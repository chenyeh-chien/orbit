import { describe, expect, it } from 'vitest'

import { formatResponseTime, formatUptime } from './format'

describe('formatResponseTime', () => {
  it.each([
    [null, '—'],
    [0, '0 ms'],
    [123.4, '123 ms'],
    [4973, '4,973 ms'],
  ])('%s 顯示為 %s', (value, expected) => {
    expect(formatResponseTime(value)).toBe(expected)
  })
})

describe('formatUptime', () => {
  it.each([
    [0, '0.00%'],
    [99.5, '99.50%'],
    [99.996, '99.99%'],
    [100, '100.00%'],
  ])('%s 顯示為 %s', (value, expected) => {
    expect(formatUptime(value)).toBe(expected)
  })
})
