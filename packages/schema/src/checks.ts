import { z } from 'zod'

import { serviceTypeSchema } from './services'

/** 所有檢查共用的逾時；變慢門檻必須比它小，否則永遠不會出現「變慢」 */
export const CHECK_TIMEOUT_MS = 10_000

/** 檢查類型，和服務類型（web、api、pwa）是兩回事 */
export const checkKindSchema = z.enum(['http', 'ssl'])
export type CheckKind = z.infer<typeof checkKindSchema>

/** 單次檢查失敗的原因；正常和變慢時沒有原因，值是 null */
export const checkErrorCodeSchema = z.enum(['timeout', 'connection', 'status', 'content'])
export type CheckErrorCode = z.infer<typeof checkErrorCodeSchema>

export const httpCheckConfigSchema = z.object({
  expectedStatus: z.number().int().min(100).max(599).default(200),
  degradedThresholdMs: z
    .number()
    .int()
    .min(100)
    .max(CHECK_TIMEOUT_MS - 1)
    .default(1500),
  /** 不檢查內容時省略。不接受空字串，因為任何內容都包含空字串，等於沒有檢查 */
  bodyIncludes: z.string().min(1).max(200).optional(),
})
export type HttpCheckConfig = z.infer<typeof httpCheckConfigSchema>

/** 網域取自服務的 url，所以沒有網域欄位 */
export const sslCheckConfigSchema = z.object({
  warnBeforeDays: z.number().int().min(1).max(60).default(14),
})
export type SslCheckConfig = z.infer<typeof sslCheckConfigSchema>

/** 用 kind 區分，TypeScript 才能由 kind 推導出 config 的型別 */
export const checkSettingSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('http'), config: httpCheckConfigSchema }),
  z.object({ kind: z.literal('ssl'), config: sslCheckConfigSchema }),
])
export type CheckSetting = z.infer<typeof checkSettingSchema>

/**
 * 網址會存進 D1 並顯示在公開頁面，所以拒絕帶有帳號密碼的網址。
 * 用正規表示式而不是 `new URL()`，因為這個 package 不依賴瀏覽器或 Workers 的 API
 */
export const serviceUrlSchema = z
  .url({ protocol: /^https$/ })
  .regex(/^https:\/\/[^\s/\\?#@]+([/?#]|$)/i, { error: '網址格式不正確，或包含帳號密碼' })

/** 新增與修改服務時的內容，表單和 Worker 用同一份驗證 */
export const serviceSettingsSchema = z.object({
  name: z.string().trim().min(1).max(50),
  projectId: z.string().min(1),
  type: serviceTypeSchema.default('web'),
  url: serviceUrlSchema,
  /** 至少一種：沒有檢查的服務不會有狀態，而列表沒有「尚無資料」 */
  checks: z
    .array(checkSettingSchema)
    .min(1)
    .refine((checks) => new Set(checks.map(({ kind }) => kind)).size === checks.length, {
      error: '每種檢查最多一個',
    }),
})
export type ServiceSettings = z.infer<typeof serviceSettingsSchema>
