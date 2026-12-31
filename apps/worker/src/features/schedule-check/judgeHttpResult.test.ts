import { httpCheckConfigSchema } from '@orbit/schema'
import { describe, expect, it } from 'vitest'

import { judgeHttpResult } from './judgeHttpResult'
import type { HttpObservation } from './types'

const config = httpCheckConfigSchema.parse({})

const responded: Extract<HttpObservation, { kind: 'responded' }> = {
  kind: 'responded',
  httpStatus: 200,
  responseTimeMs: 100,
  bodyMatched: null,
}

describe('judgeHttpResult', () => {
  it.each(['timeout', 'connection'] as const)(
    '沒有完成的檢查是失敗，沒有回應時間：%s',
    (reason) => {
      expect(judgeHttpResult({ kind: 'no-response', reason, httpStatus: null }, config)).toEqual({
        result: 'down',
        errorCode: reason,
        httpStatus: null,
        responseTimeMs: null,
      })
    },
  )

  it.each([
    ['狀態碼不同', { httpStatus: 500 }, 'status'],
    ['內容不符', { bodyMatched: false }, 'content'],
    ['狀態碼和內容都不符時，回報狀態碼', { httpStatus: 500, bodyMatched: false }, 'status'],
    ['又慢又不符時是失敗，不是變慢', { httpStatus: 500, responseTimeMs: 3000 }, 'status'],
  ])('有回應但不符合預期是失敗：%s', (_case, override, errorCode) => {
    const observation = { ...responded, ...override }

    expect(judgeHttpResult(observation, config)).toEqual({
      result: 'down',
      errorCode,
      httpStatus: observation.httpStatus,
      responseTimeMs: observation.responseTimeMs,
    })
  })

  it.each([
    [1499, 'up'],
    [1500, 'degraded'],
    [1501, 'degraded'],
  ])('門檻是 1,500 ms 時，%i ms 是 %s', (responseTimeMs, result) => {
    expect(judgeHttpResult({ ...responded, responseTimeMs }, config)).toMatchObject({
      result,
      errorCode: null,
    })
  })

  it('預期狀態碼可以不是 200', () => {
    expect(
      judgeHttpResult({ ...responded, httpStatus: 401 }, { ...config, expectedStatus: 401 }).result,
    ).toBe('up')
  })
})
