import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { requestHttpCheck } from './requestHttpCheck'

const URL_UNDER_TEST = 'https://example.com/health'
const fetchMock = vi.fn<typeof fetch>()

/** 逾時改由測試觸發，不用真的等 10 秒 */
let timeout: AbortController

beforeEach(() => {
  timeout = new AbortController()
  vi.spyOn(AbortSignal, 'timeout').mockReturnValue(timeout.signal)
  vi.stubGlobal('fetch', fetchMock)
  vi.useFakeTimers({ toFake: ['Date'] })
})

afterEach(() => {
  fetchMock.mockReset()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

function respondAfter(ms: number, response: Response): void {
  fetchMock.mockImplementation(async () => {
    vi.setSystemTime(Date.now() + ms)
    return response
  })
}

describe('requestHttpCheck', () => {
  it('回報狀態碼和回應時間，沒有指定文字時不檢查內容', async () => {
    respondAfter(120, new Response('ok'))

    expect(await requestHttpCheck(URL_UNDER_TEST, {})).toEqual({
      kind: 'responded',
      httpStatus: 200,
      responseTimeMs: 120,
      bodyMatched: null,
    })
  })

  it('不跟隨重新導向、不使用快取，逾時是 10 秒', async () => {
    respondAfter(10, new Response(null, { status: 301 }))

    expect(await requestHttpCheck(URL_UNDER_TEST, {})).toMatchObject({ httpStatus: 301 })
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(URL_UNDER_TEST, {
      redirect: 'manual',
      cache: 'no-store',
      signal: timeout.signal,
    })
    expect(AbortSignal.timeout).toHaveBeenCalledWith(10_000)
  })

  it('回應時間不含下載內容的時間', async () => {
    const body = new ReadableStream<Uint8Array>(
      {
        pull(controller) {
          vi.setSystemTime(Date.now() + 3000)
          controller.enqueue(new TextEncoder().encode('ok'))
          controller.close()
        },
      },
      { highWaterMark: 0 },
    )
    respondAfter(50, new Response(body))

    expect(await requestHttpCheck(URL_UNDER_TEST, { bodyIncludes: 'ok' })).toMatchObject({
      responseTimeMs: 50,
      bodyMatched: true,
    })
  })

  it.each([
    ['有包含', '<h1>服務正常</h1>', true],
    ['大小寫不同', '<h1>OK</h1>', false],
    ['沒有內容', null, false],
  ])('比對指定文字：%s', async (_case, body, bodyMatched) => {
    respondAfter(10, new Response(body))
    const bodyIncludes = bodyMatched ? '服務正常' : 'ok'

    expect(await requestHttpCheck(URL_UNDER_TEST, { bodyIncludes })).toMatchObject({ bodyMatched })
  })

  it('中文字被切在兩段之間時仍能比對', async () => {
    const bytes = new TextEncoder().encode('正常')
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(bytes.slice(0, 2))
        controller.enqueue(bytes.slice(2))
        controller.close()
      },
    })
    respondAfter(10, new Response(body))

    expect(await requestHttpCheck(URL_UNDER_TEST, { bodyIncludes: '正常' })).toMatchObject({
      bodyMatched: true,
    })
  })

  it('只讀前 100 KB，剛好在範圍內的文字找得到，超出的找不到', async () => {
    const limit = 100 * 1024
    respondAfter(10, new Response('a'.repeat(limit - 2) + 'ok'))
    expect(await requestHttpCheck(URL_UNDER_TEST, { bodyIncludes: 'ok' })).toMatchObject({
      bodyMatched: true,
    })

    respondAfter(10, new Response('a'.repeat(limit - 1) + 'ok'))
    expect(await requestHttpCheck(URL_UNDER_TEST, { bodyIncludes: 'ok' })).toMatchObject({
      bodyMatched: false,
    })
  })

  it('連不上時回報 connection，不丟出例外', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network connection lost'))

    expect(await requestHttpCheck(URL_UNDER_TEST, {})).toEqual({
      kind: 'no-response',
      reason: 'connection',
      httpStatus: null,
    })
  })

  it('等待回應時逾時，回報 timeout', async () => {
    fetchMock.mockImplementation(async () => {
      timeout.abort()
      throw timeout.signal.reason
    })

    expect(await requestHttpCheck(URL_UNDER_TEST, {})).toEqual({
      kind: 'no-response',
      reason: 'timeout',
      httpStatus: null,
    })
  })

  it('讀取內容時逾時，也回報 timeout，並保留已收到的狀態碼', async () => {
    const body = new ReadableStream<Uint8Array>(
      {
        pull(controller) {
          timeout.abort()
          controller.error(timeout.signal.reason)
        },
      },
      { highWaterMark: 0 },
    )
    respondAfter(10, new Response(body))

    expect(await requestHttpCheck(URL_UNDER_TEST, { bodyIncludes: 'ok' })).toEqual({
      kind: 'no-response',
      reason: 'timeout',
      httpStatus: 200,
    })
  })
})
