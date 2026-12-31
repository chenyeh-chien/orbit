import { z } from 'zod'

/** Worker `GET /health` 的回應格式 */
export const healthResponseSchema = z.object({
  ok: z.literal(true),
})

export type HealthResponse = z.infer<typeof healthResponseSchema>

export * from './services'
export * from './checks'
