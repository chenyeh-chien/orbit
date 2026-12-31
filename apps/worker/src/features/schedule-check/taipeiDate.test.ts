import { describe, expect, it } from 'vitest'

import { toTaipeiDate } from './taipeiDate'

describe('toTaipeiDate', () => {
  it.each([
    ['2026-12-31T15:59:59.999Z', '2026-12-31'],
    ['2026-12-31T16:00:00.000Z', '2027-01-01'],
  ])('以台北時間午夜換日：%s 是 %s', (time, date) => {
    expect(toTaipeiDate(Date.parse(time))).toBe(date)
  })
})
