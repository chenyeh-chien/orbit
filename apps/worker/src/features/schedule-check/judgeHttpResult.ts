import type { HttpCheckConfig } from '@orbit/schema'

import type { CheckOutcome, HttpObservation } from './types'

/**
 * 判定單次檢查的結果，不考慮之前的紀錄。
 * 判斷順序就是 `docs/features/checks.md`「單次檢查的結果」的順序，符合的第一條就是結果
 */
export function judgeHttpResult(
  observation: HttpObservation,
  { expectedStatus, degradedThresholdMs }: HttpCheckConfig,
): CheckOutcome {
  const { httpStatus } = observation

  if (observation.kind === 'no-response') {
    return { result: 'down', errorCode: observation.reason, httpStatus, responseTimeMs: null }
  }

  const { responseTimeMs, bodyMatched } = observation

  if (httpStatus !== expectedStatus) {
    return { result: 'down', errorCode: 'status', httpStatus, responseTimeMs }
  }
  // null 代表沒有設定要檢查的文字，不算不符
  if (bodyMatched === false) {
    return { result: 'down', errorCode: 'content', httpStatus, responseTimeMs }
  }

  const result = responseTimeMs >= degradedThresholdMs ? 'degraded' : 'up'
  return { result, errorCode: null, httpStatus, responseTimeMs }
}
