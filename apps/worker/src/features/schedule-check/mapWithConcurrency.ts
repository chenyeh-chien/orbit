/**
 * 同時最多執行 `limit` 個，結果依照輸入的順序，其中一個失敗不影響其他的。
 *
 * Workers 本來就會讓第 7 個連線排隊，但逾時的計時器在排隊時就開始跑，
 * 前面的服務很慢時會讓後面的被誤判為逾時，所以要自己排隊，輪到時才開始
 */
export async function mapWithConcurrency<T, R>(
  items: readonly T[],
  limit: number,
  run: (item: T) => Promise<R>,
): Promise<PromiseSettledResult<R>[]> {
  const results: PromiseSettledResult<R>[] = []
  // 所有 worker 共用同一個 iterator，誰先做完誰就拿下一個
  const queue = items.entries()

  async function worker(): Promise<void> {
    for (const [index, item] of queue) {
      const [result] = await Promise.allSettled([run(item)])
      results[index] = result
    }
  }

  await Promise.all(Array.from({ length: limit }, worker))
  return results
}
