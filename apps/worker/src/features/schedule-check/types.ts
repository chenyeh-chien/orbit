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

/**
 * 由最近兩次的單次結果決定服務狀態，規則見 `docs/features/checks.md` 的「服務狀態」。
 * `previous` 是上一筆紀錄，第一次檢查時是 null
 */
export type JudgeServiceStatus = (
  previous: ServiceStatus | null,
  current: ServiceStatus,
) => ServiceStatus

/** 一個要執行的 HTTP 檢查，以及判定狀態需要的歷史資料 */
export interface HttpCheckTarget {
  checkId: string
  serviceId: string
  serviceName: string
  url: string
  config: HttpCheckConfig
  /** 這次檢查之前的服務狀態 */
  serviceStatus: ServiceStatus
  previousResult: ServiceStatus | null
}

export interface CompletedCheck {
  target: HttpCheckTarget
  outcome: CheckOutcome
  /** 這次檢查之後的服務狀態 */
  nextStatus: ServiceStatus
}
