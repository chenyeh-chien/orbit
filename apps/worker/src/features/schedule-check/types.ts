import type { CheckErrorCode, HttpCheckConfig, ServiceStatus } from '@orbit/schema'

/** 送出一次 HTTP 檢查後觀察到的事實，還沒有判定正常或異常 */
export type HttpObservation =
  | {
      kind: 'no-response'
      reason: Extract<CheckErrorCode, 'timeout' | 'connection'>
      /** 收到標頭後才中斷時有值 */
      httpStatus: number | null
    }
  | {
      kind: 'responded'
      httpStatus: number
      responseTimeMs: number
      /** 沒有設定 `bodyIncludes` 時是 null，代表不檢查內容 */
      bodyMatched: boolean | null
    }

/** 單次檢查的結果，對應 `check_results` 的一列 */
export interface CheckOutcome {
  result: ServiceStatus
  errorCode: CheckErrorCode | null
  httpStatus: number | null
  responseTimeMs: number | null
}

/** 規則見 `docs/features/checks.md` 的「單次檢查的結果」 */
export type JudgeHttpResult = (
  observation: HttpObservation,
  config: HttpCheckConfig,
) => CheckOutcome
