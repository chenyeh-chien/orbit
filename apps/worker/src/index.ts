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
    // 尚未接上 runScheduledChecks（src/features/schedule-check）：還缺 judgeServiceStatus 和 D1 binding
  },
} satisfies ExportedHandler<Env>
