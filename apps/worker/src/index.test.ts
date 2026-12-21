import { env } from 'cloudflare:workers'
import { createExecutionContext, waitOnExecutionContext } from 'cloudflare:test'
import { describe, it, expect } from 'vitest'
import { healthResponseSchema } from '@orbit/schema'

import worker from './index'

// 讓傳進 worker.fetch() 的 Request 帶有正確的型別
const IncomingRequest = Request<unknown, IncomingRequestCfProperties>

async function callWorker(path: string): Promise<Response> {
  const ctx = createExecutionContext()
  const response = await worker.fetch(new IncomingRequest(`http://example.com${path}`), env, ctx)
  await waitOnExecutionContext(ctx)
  return response
}

describe('GET /health', () => {
  it('回傳 200 與 { ok: true }', async () => {
    const response = await callWorker('/health')

    expect(response.status).toBe(200)
    expect(healthResponseSchema.parse(await response.json())).toEqual({ ok: true })
  })
})

describe('未知路徑', () => {
  it('回傳 404', async () => {
    const response = await callWorker('/unknown')

    expect(response.status).toBe(404)
  })
})
