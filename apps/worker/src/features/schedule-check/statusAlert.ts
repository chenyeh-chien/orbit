import type { CheckErrorCode, ServiceStatus } from '@orbit/schema'

import type { CompletedCheck } from './types'

const WEBHOOK_TIMEOUT_MS = 10_000

/** Discord 一則訊息最多 2,000 字，服務名稱最多 50 字，20 行不會超過 */
const MAX_ALERT_LINES = 20

const ERROR_LABELS: Record<CheckErrorCode, string> = {
  timeout: '逾時',
  connection: '連不上',
  status: '狀態碼不符',
  content: '內容不符',
}

const RECOVERED_LABELS: Record<Exclude<ServiceStatus, 'down'>, string> = {
  up: '🟢 恢復正常',
  degraded: '🟡 恢復，但變慢',
}

/** 只有進入或離開「失敗」才通知；第一次檢查不通知，因為畫面上會直接看到 */
function needsAlert({ target, nextStatus }: CompletedCheck): boolean {
  if (target.previousResult === null) return false
  return (target.serviceStatus === 'down') !== (nextStatus === 'down')
}

function formatLine({ target, outcome, nextStatus }: CompletedCheck): string {
  if (nextStatus !== 'down') return `${RECOVERED_LABELS[nextStatus]}：${target.serviceName}`
  const reason = outcome.errorCode ? `（${ERROR_LABELS[outcome.errorCode]}）` : ''
  return `🔴 失敗：${target.serviceName}${reason}`
}

/** 把這次排程的狀態改變合併成一則訊息；不需要通知時回傳 null */
export function createAlertMessage(completedChecks: readonly CompletedCheck[]): string | null {
  const lines = completedChecks.filter(needsAlert).map(formatLine)
  if (lines.length === 0) return null

  const hiddenCount = lines.length - MAX_ALERT_LINES
  if (hiddenCount <= 0) return lines.join('\n')
  return [...lines.slice(0, MAX_ALERT_LINES), `另外還有 ${hiddenCount} 個服務`].join('\n')
}

/** 通知失敗只記錄，不丟出例外，才不會影響排程的其他工作 */
export async function sendAlert(webhookUrl: string, message: string): Promise<void> {
  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // 服務名稱裡的 @everyone 不能真的通知所有人
      body: JSON.stringify({ content: message, allowed_mentions: { parse: [] } }),
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    })
    await response.body?.cancel()
    if (!response.ok) console.error(`Discord 通知失敗：HTTP ${response.status}`)
  } catch (error) {
    // 只記錄錯誤名稱，因為錯誤訊息可能包含 webhook 網址，而網址等同密鑰
    console.error(`Discord 通知失敗：${error instanceof Error ? error.name : '未知錯誤'}`)
  }
}
