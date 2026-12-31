import { CHECK_TIMEOUT_MS } from '@orbit/schema'
import type { HttpCheckConfig } from '@orbit/schema'

import type { HttpObservation } from './types'

/** 讀取內容會用掉 CPU 時間，免費方案每次排程只有 10 ms */
const MAX_BODY_BYTES = 100 * 1024

async function readBodyPrefix(response: Response): Promise<string> {
  if (!response.body) return ''

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let text = ''
  let remainingBytes = MAX_BODY_BYTES

  while (remainingBytes > 0) {
    const { done, value } = await reader.read()
    if (done) break
    const chunk = value.subarray(0, remainingBytes)
    remainingBytes -= chunk.byteLength
    // stream: true 讓被切在兩段之間的中文字能正確解碼
    text += decoder.decode(chunk, { stream: true })
  }

  await reader.cancel()
  return text
}

/**
 * 送出一次檢查，只回報觀察到的事實。
 * 連不上和逾時是檢查的正常結果，所以用回傳值表示，不丟出例外
 */
export async function requestHttpCheck(
  url: string,
  { bodyIncludes }: Pick<HttpCheckConfig, 'bodyIncludes'>,
): Promise<HttpObservation> {
  // 同一個 signal 也會中斷讀取內容，所以逾時包含下載的時間
  const signal = AbortSignal.timeout(CHECK_TIMEOUT_MS)
  const startedAt = Date.now()
  let httpStatus: number | null = null

  try {
    const response = await fetch(url, { redirect: 'manual', cache: 'no-store', signal })
    const responseTimeMs = Date.now() - startedAt
    httpStatus = response.status

    if (bodyIncludes === undefined) {
      // 不讀內容也要取消，否則連線會一直開著
      await response.body?.cancel()
      return { kind: 'responded', httpStatus, responseTimeMs, bodyMatched: null }
    }

    const body = await readBodyPrefix(response)
    return {
      kind: 'responded',
      httpStatus,
      responseTimeMs,
      bodyMatched: body.includes(bodyIncludes),
    }
  } catch {
    return { kind: 'no-response', reason: signal.aborted ? 'timeout' : 'connection', httpStatus }
  }
}
