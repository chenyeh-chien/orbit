import { httpCheckConfigSchema } from '@orbit/schema'
import type { ServiceStatus } from '@orbit/schema'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { createAlertMessage, sendAlert } from './statusAlert'
import type { CompletedCheck } from './types'

const WEBHOOK_URL = 'https://discord.example/webhook/secret-token'

function createCheck(
  before: ServiceStatus,
  after: ServiceStatus,
  target: Partial<CompletedCheck['target']> = {},
): CompletedCheck {
  return {
    target: {
      checkId: 'c1',
      serviceId: 's1',
      serviceName: 'Blog API',
      url: 'https://example.com',
      config: httpCheckConfigSchema.parse({}),
      serviceStatus: before,
      previousResult: before,
      ...target,
    },
    outcome: {
      result: after,
      errorCode: after === 'down' ? 'timeout' : null,
      httpStatus: null,
      responseTimeMs: null,
    },
    nextStatus: after,
  }
}

describe('createAlertMessage', () => {
  it.each([
    ['up', 'down', '🔴 失敗：Blog API（逾時）'],
    ['degraded', 'down', '🔴 失敗：Blog API（逾時）'],
    ['down', 'up', '🟢 恢復正常：Blog API'],
    ['down', 'degraded', '🟡 恢復，但變慢：Blog API'],
  ] as const)('進入或離開失敗時通知：%s → %s', (before, after, message) => {
    expect(createAlertMessage([createCheck(before, after)])).toBe(message)
  })

  it.each([
    ['up', 'degraded'],
    ['degraded', 'up'],
    ['down', 'down'],
    ['up', 'up'],
  ] as const)('變慢或狀態沒有改變時不通知：%s → %s', (before, after) => {
    expect(createAlertMessage([createCheck(before, after)])).toBeNull()
  })

  it('第一次檢查就失敗時不通知', () => {
    expect(createAlertMessage([createCheck('up', 'down', { previousResult: null })])).toBeNull()
  })

  it('多個服務合併成一則，40 個名稱最長的服務也不超過 Discord 的 2,000 字', () => {
    const checks = Array.from({ length: 40 }, () =>
      createCheck('up', 'down', { serviceName: '名'.repeat(50) }),
    )
    const message = createAlertMessage(checks)

    expect(message?.split('\n')).toHaveLength(21)
    expect(message).toContain('另外還有 20 個服務')
    expect(message?.length).toBeLessThanOrEqual(2000)
  })
})

describe('sendAlert', () => {
  const fetchMock = vi.fn<typeof fetch>()
  const consoleError = vi.fn<typeof console.error>()

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock)
    vi.spyOn(console, 'error').mockImplementation(consoleError)
  })

  afterEach(() => {
    fetchMock.mockReset()
    consoleError.mockReset()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('送出訊息，並且不觸發 @everyone', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }))
    await sendAlert(WEBHOOK_URL, '@everyone')

    const [url, init] = fetchMock.mock.calls[0] ?? []
    expect(url).toBe(WEBHOOK_URL)
    expect(JSON.parse(String(init?.body))).toEqual({
      content: '@everyone',
      allowed_mentions: { parse: [] },
    })
    expect(consoleError).not.toHaveBeenCalled()
  })

  it('Discord 回應錯誤時只記錄，不丟出例外', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 429 }))
    await sendAlert(WEBHOOK_URL, '訊息')

    expect(consoleError).toHaveBeenCalledExactlyOnceWith('Discord 通知失敗：HTTP 429')
  })

  it('連不上時只記錄，而且 log 不含 webhook 網址', async () => {
    fetchMock.mockRejectedValue(new TypeError(`Invalid URL: ${WEBHOOK_URL}`))
    await sendAlert(WEBHOOK_URL, '訊息')

    expect(consoleError).toHaveBeenCalledExactlyOnceWith('Discord 通知失敗：TypeError')
  })
})
