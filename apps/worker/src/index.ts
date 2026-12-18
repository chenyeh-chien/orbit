import type { HealthResponse } from '@orbit/schema'

export default {
  async fetch(request, _env, _ctx): Promise<Response> {
    const url = new URL(request.url)

    if (request.method === 'GET' && url.pathname === '/health') {
      return Response.json({ ok: true } satisfies HealthResponse)
    }

    return new Response('Not Found', { status: 404 })
  },

  async scheduled(_controller, _env, _ctx): Promise<void> {
    // 排程檢查尚未實作（src/features/schedule-check）
  },
} satisfies ExportedHandler<Env>
