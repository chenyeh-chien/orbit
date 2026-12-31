import { describe, expect, it } from 'vitest'

import { mapWithConcurrency } from './mapWithConcurrency'

describe('mapWithConcurrency', () => {
  it('同時執行的數量不超過上限，前面的完成後才開始下一個', async () => {
    const started: number[] = []
    const finishers: (() => void)[] = []
    const all = mapWithConcurrency([0, 1, 2], 2, (item) => {
      started.push(item)
      return new Promise<void>((resolve) => finishers.push(resolve))
    })

    expect(started).toEqual([0, 1])

    finishers[1]?.()
    await expect.poll(() => started).toEqual([0, 1, 2])

    finishers[0]?.()
    finishers[2]?.()
    await all
  })

  it('其中一個失敗時，其他的照常完成，結果依照輸入的順序', async () => {
    const results = await mapWithConcurrency([1, 2, 3], 2, async (item) => {
      if (item === 2) throw new Error('失敗')
      return item * 10
    })

    expect(results).toEqual([
      { status: 'fulfilled', value: 10 },
      { status: 'rejected', reason: new Error('失敗') },
      { status: 'fulfilled', value: 30 },
    ])
  })

  it('沒有項目時回傳空陣列', async () => {
    expect(await mapWithConcurrency([], 6, async () => 1)).toEqual([])
  })
})
