const TAIPEI_OFFSET_MS = 8 * 60 * 60 * 1000

/** 台灣沒有日光節約時間，固定加 8 小時就好，不需要用較耗 CPU 的 Intl */
export function toTaipeiDate(timestamp: number): string {
  return new Date(timestamp + TAIPEI_OFFSET_MS).toISOString().slice(0, 10)
}
