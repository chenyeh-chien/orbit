import { deleteExpiredResults, loadHttpChecks, saveCompletedChecks } from './checkStore'
import { judgeHttpResult } from './judgeHttpResult'
import { mapWithConcurrency } from './mapWithConcurrency'
import { requestHttpCheck } from './requestHttpCheck'
import { createAlertMessage, sendAlert } from './statusAlert'
import type { CompletedCheck, JudgeServiceStatus } from './types'

/** Workers 同時等待回應的連線上限 */
const MAX_CONCURRENT_CHECKS = 6

interface ScheduledChecksOptions {
  db: D1Database
  webhookUrl: string
  /** 用排程時間而不是現在時間，同一次排程重複執行才會是同一筆紀錄 */
  scheduledTime: number
  judgeServiceStatus: JudgeServiceStatus
}

/** 執行一次排程：檢查 → 寫入 → 通知 → 清理。先寫入再通知，通知失敗才不會影響結果 */
export async function runScheduledChecks({
  db,
  webhookUrl,
  scheduledTime,
  judgeServiceStatus,
}: ScheduledChecksOptions): Promise<void> {
  const targets = await loadHttpChecks(db, scheduledTime)

  const settledChecks = await mapWithConcurrency(
    targets,
    MAX_CONCURRENT_CHECKS,
    async (target): Promise<CompletedCheck> => {
      const observation = await requestHttpCheck(target.url, target.config)
      const outcome = judgeHttpResult(observation, target.config)
      const nextStatus = judgeServiceStatus(target.previousResult, outcome.result)
      return { target, outcome, nextStatus }
    },
  )

  const completedChecks = settledChecks.flatMap((settled) => {
    if (settled.status === 'fulfilled') return [settled.value]
    console.error('檢查時發生未預期的錯誤', settled.reason)
    return []
  })

  await saveCompletedChecks(db, completedChecks, scheduledTime)

  const message = createAlertMessage(completedChecks)
  if (message !== null) await sendAlert(webhookUrl, message)

  await deleteExpiredResults(db, scheduledTime)
}
