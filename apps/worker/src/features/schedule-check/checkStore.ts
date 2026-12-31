import { httpCheckConfigSchema, serviceUrlSchema } from '@orbit/schema'
import type { ServiceStatus } from '@orbit/schema'

import { toTaipeiDate } from './taipeiDate'
import type { CompletedCheck, HttpCheckTarget } from './types'

const RESULT_RETENTION_MS = 30 * 24 * 60 * 60 * 1000

interface HttpCheckRow {
  checkId: string
  serviceId: string
  serviceName: string
  url: string
  config: string
  serviceStatus: ServiceStatus
  previousResult: ServiceStatus | null
}

/** 設定可能被直接改在 D1 裡，所以讀出來也要驗證。不合法時丟出例外 */
function parseTarget(row: HttpCheckRow): HttpCheckTarget {
  return {
    ...row,
    url: serviceUrlSchema.parse(row.url),
    config: httpCheckConfigSchema.parse(JSON.parse(row.config)),
  }
}

/** 讀出這次排程要做的 HTTP 檢查。已經有這次結果的不再檢查，所以同一次排程重複執行是安全的 */
export async function loadHttpChecks(
  db: D1Database,
  scheduledTime: number,
): Promise<HttpCheckTarget[]> {
  const { results } = await db
    .prepare(
      `SELECT
        checks.id AS checkId,
        services.id AS serviceId,
        services.name AS serviceName,
        services.url AS url,
        checks.config AS config,
        services.status AS serviceStatus,
        (
          SELECT result FROM check_results
          WHERE check_id = checks.id AND checked_at < ?1
          ORDER BY checked_at DESC
          LIMIT 1
        ) AS previousResult
      FROM checks
      JOIN services ON services.id = checks.service_id
      WHERE checks.kind = 'http'
        AND NOT EXISTS (
          SELECT 1 FROM check_results WHERE check_id = checks.id AND checked_at = ?1
        )`,
    )
    .bind(scheduledTime)
    .all<HttpCheckRow>()

  return results.flatMap((row) => {
    try {
      return [parseTarget(row)]
    } catch {
      // 一個服務的設定壞掉，不能讓其他服務都停止檢查
      console.error(`檢查設定不合法，略過：${row.checkId}`)
      return []
    }
  })
}

/**
 * 寫入一次排程的所有結果。batch 是一個交易，不會只寫入一部分，
 * 而且不論有幾個語句，都只算一次 D1 查詢
 */
export async function saveCompletedChecks(
  db: D1Database,
  completedChecks: readonly CompletedCheck[],
  checkedAt: number,
): Promise<void> {
  if (completedChecks.length === 0) return

  const updateStatus = db.prepare(
    `UPDATE services SET status = ?2, response_time_ms = ?3, last_checked_at = ?4
     WHERE id = ?1 AND last_checked_at < ?4`,
  )
  // 從 checks 讀出 id 再寫入：檢查途中服務被刪除時寫入 0 列，不會違反外鍵而讓整批失敗
  const addDailyStats = db.prepare(
    `INSERT INTO check_daily_stats (check_id, date, total, degraded, down)
     SELECT id, ?2, 1, ?3, ?4 FROM checks
     WHERE id = ?1
       AND NOT EXISTS (SELECT 1 FROM check_results WHERE check_id = ?1 AND checked_at = ?5)
     ON CONFLICT (check_id, date) DO UPDATE SET
       total = total + 1,
       degraded = degraded + excluded.degraded,
       down = down + excluded.down`,
  )
  const insertResult = db.prepare(
    `INSERT INTO check_results
       (check_id, checked_at, result, response_time_ms, http_status, error_code)
     SELECT id, ?2, ?3, ?4, ?5, ?6 FROM checks
     WHERE id = ?1
     ON CONFLICT (check_id, checked_at) DO NOTHING`,
  )
  const date = toTaipeiDate(checkedAt)

  await db.batch(
    completedChecks.flatMap(({ target, outcome, nextStatus }) => [
      updateStatus.bind(target.serviceId, nextStatus, outcome.responseTimeMs, checkedAt),
      // 統計要在結果之前寫入，才能用「還沒有這筆結果」避免重複計算
      addDailyStats.bind(
        target.checkId,
        date,
        outcome.result === 'degraded' ? 1 : 0,
        outcome.result === 'down' ? 1 : 0,
        checkedAt,
      ),
      insertResult.bind(
        target.checkId,
        checkedAt,
        outcome.result,
        outcome.responseTimeMs,
        outcome.httpStatus,
        outcome.errorCode,
      ),
    ]),
  )
}

/**
 * 刪除超過 30 天的結果。
 * 要帶 check_id 才能用到主鍵；只用 checked_at 會每 5 分鐘掃描整張表，用完每天的讀取額度
 */
export async function deleteExpiredResults(db: D1Database, now: number): Promise<D1Meta> {
  const { meta } = await db
    .prepare(
      `DELETE FROM check_results
       WHERE check_id IN (SELECT id FROM checks) AND checked_at < ?1`,
    )
    .bind(now - RESULT_RETENTION_MS)
    .run()
  return meta
}
