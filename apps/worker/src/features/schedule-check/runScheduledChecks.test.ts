import { env } from 'cloudflare:workers'
import type { CheckKind } from '@orbit/schema'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { deleteExpiredResults } from './checkStore'
import { runScheduledChecks } from './runScheduledChecks'
import type { JudgeServiceStatus } from './types'

const WEBHOOK_URL = 'https://discord.example/webhook'
const FIVE_MINUTES = 5 * 60 * 1000
const DAY = 24 * 60 * 60 * 1000
// 台北時間 2026-12-31 08:00
const NOW = Date.parse('2026-12-31T00:00:00Z')

const fetchMock = vi.fn<(url: string) => Promise<Response>>()
/** 狀態判定由 judgeServiceStatus 自己的測試負責，這裡只指定回傳值 */
const judgeServiceStatus = vi.fn<JudgeServiceStatus>()

const run = (scheduledTime = NOW) =>
  runScheduledChecks({ db: env.DB, webhookUrl: WEBHOOK_URL, scheduledTime, judgeServiceStatus })

async function addService(
  id: string,
  { url = `https://${id}.example.com`, config = '{}', kind = 'http' as CheckKind } = {},
): Promise<void> {
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO services (id, project_id, name, type, url, status, last_checked_at)
       VALUES (?1, 'p1', ?1, 'web', ?2, 'up', 0)`,
    ).bind(id, url),
    env.DB.prepare('INSERT INTO checks (id, service_id, kind, config) VALUES (?, ?, ?, ?)').bind(
      `check-${id}`,
      id,
      kind,
      config,
    ),
  ])
}

async function addResult(checkId: string, checkedAt: number, result = 'up'): Promise<void> {
  await env.DB.prepare('INSERT INTO check_results (check_id, checked_at, result) VALUES (?, ?, ?)')
    .bind(checkId, checkedAt, result)
    .run()
}

async function readRows(sql: string): Promise<Record<string, unknown>[]> {
  const { results } = await env.DB.prepare(sql).all()
  return results
}

const readResults = () => readRows('SELECT * FROM check_results ORDER BY check_id, checked_at')
const readStats = () => readRows('SELECT * FROM check_daily_stats ORDER BY check_id, date')

beforeEach(async () => {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM services'),
    env.DB.prepare('DELETE FROM projects'),
    env.DB.prepare("INSERT INTO projects (id, name) VALUES ('p1', 'Blog')"),
  ])
  vi.stubGlobal('fetch', fetchMock)
  vi.spyOn(console, 'error').mockImplementation(() => {})
  fetchMock.mockImplementation(async () => new Response('ok'))
  judgeServiceStatus.mockReturnValue('up')
})

afterEach(() => {
  fetchMock.mockReset()
  judgeServiceStatus.mockReset()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('runScheduledChecks', () => {
  it('寫入結果、每日統計和服務目前的狀態', async () => {
    await addService('a')
    fetchMock.mockImplementation(async () => new Response(null, { status: 500 }))
    judgeServiceStatus.mockReturnValue('degraded')
    await run()

    expect(await readResults()).toEqual([
      {
        check_id: 'check-a',
        checked_at: NOW,
        result: 'down',
        response_time_ms: expect.any(Number),
        http_status: 500,
        error_code: 'status',
      },
    ])
    expect(await readStats()).toEqual([
      { check_id: 'check-a', date: '2026-12-31', total: 1, degraded: 0, down: 1 },
    ])
    expect(await readRows('SELECT status, last_checked_at FROM services')).toEqual([
      { status: 'degraded', last_checked_at: NOW },
    ])
  })

  it('用上一筆和這一筆的單次結果判定狀態，第一次檢查沒有上一筆', async () => {
    await addService('a')
    await run()
    expect(judgeServiceStatus).toHaveBeenLastCalledWith(null, 'up')

    await addResult('check-a', NOW + FIVE_MINUTES, 'degraded')
    await run(NOW + 2 * FIVE_MINUTES)
    expect(judgeServiceStatus).toHaveBeenLastCalledWith('degraded', 'up')
  })

  it('同一天的結果累加在同一列統計', async () => {
    await addService('a')
    await run()
    fetchMock.mockRejectedValue(new TypeError('Network connection lost'))
    await run(NOW + FIVE_MINUTES)

    expect(await readStats()).toEqual([
      { check_id: 'check-a', date: '2026-12-31', total: 2, degraded: 0, down: 1 },
    ])
  })

  it('同一次排程重複執行時，不會重複檢查或重複計算', async () => {
    await addService('a')
    await run()
    await run()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(await readResults()).toHaveLength(1)
    expect(await readStats()).toMatchObject([{ total: 1 }])
  })

  it('同一次排程同時執行兩次時，也只留一筆結果', async () => {
    await addService('a')
    await Promise.all([run(), run()])

    expect(await readResults()).toHaveLength(1)
    expect(await readStats()).toMatchObject([{ total: 1 }])
  })

  it('一個服務連不上或設定不合法時，其他服務照常檢查', async () => {
    await addService('bad-config', { config: '{"expectedStatus":0}' })
    await addService('bad-json', { config: '{' })
    await addService('bad-url', { url: 'http://example.com' })
    await addService('offline')
    await addService('ok')
    fetchMock.mockImplementation(async (url) => {
      if (url.includes('offline')) throw new TypeError('Network connection lost')
      return new Response('ok')
    })
    await run()

    expect(await readResults()).toMatchObject([
      { check_id: 'check-offline', result: 'down', error_code: 'connection' },
      { check_id: 'check-ok', result: 'up' },
    ])
  })

  it('檢查途中有服務被刪除時，其他服務的結果仍會寫入', async () => {
    await addService('deleted')
    await addService('kept')
    fetchMock.mockImplementation(async (url) => {
      if (url.includes('deleted')) {
        await env.DB.prepare("DELETE FROM services WHERE id = 'deleted'").run()
      }
      return new Response('ok')
    })
    await run()

    expect(await readResults()).toMatchObject([{ check_id: 'check-kept' }])
  })

  it('SSL 檢查移到 W10，排程不執行', async () => {
    await addService('a', { kind: 'ssl' })
    await run()

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('服務變成失敗時通知，通知失敗不影響已寫入的結果', async () => {
    await addService('a')
    await addResult('check-a', NOW - FIVE_MINUTES, 'down')
    judgeServiceStatus.mockReturnValue('down')
    fetchMock.mockRejectedValue(new TypeError('Network connection lost'))
    await run()

    expect(fetchMock).toHaveBeenLastCalledWith(WEBHOOK_URL, expect.anything())
    expect(await readRows('SELECT status FROM services')).toEqual([{ status: 'down' }])
  })

  it('刪除超過 30 天的結果，每日統計保留', async () => {
    await addService('a')
    await run(NOW - 30 * DAY - FIVE_MINUTES)
    await run(NOW - 30 * DAY)
    await run()

    expect((await readResults()).map((row) => row.checked_at)).toEqual([NOW - 30 * DAY, NOW])
    expect(await readStats()).toHaveLength(2)
  })
})

describe('D1 用量', () => {
  it('清理時不掃描還沒過期的結果', async () => {
    await addService('a')
    await env.DB.batch(
      Array.from({ length: 200 }, (_, index) =>
        env.DB.prepare(
          "INSERT INTO check_results (check_id, checked_at, result) VALUES ('check-a', ?, 'up')",
        ).bind(NOW - index),
      ),
    )
    const meta = await deleteExpiredResults(env.DB, NOW)

    expect(meta.rows_read).toBeLessThan(10)
  })
})
