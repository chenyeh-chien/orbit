import { z } from 'zod'

/** 由後端判定，前端只顯示 */
export const serviceStatusSchema = z.enum(['up', 'degraded', 'down'])
export type ServiceStatus = z.infer<typeof serviceStatusSchema>

export const serviceTypeSchema = z.enum(['web', 'api', 'pwa'])
export type ServiceType = z.infer<typeof serviceTypeSchema>

export const serviceSortSchema = z.enum(['status', 'responseTime', 'uptime'])
export type ServiceSort = z.infer<typeof serviceSortSchema>

export const sortOrderSchema = z.enum(['asc', 'desc'])
export type SortOrder = z.infer<typeof sortOrderSchema>

export const servicePageSizeSchema = z.literal([20, 50, 100])
export type ServicePageSize = z.infer<typeof servicePageSizeSchema>

export const projectSchema = z.object({
  id: z.string(),
  name: z.string(),
})
export type Project = z.infer<typeof projectSchema>

export const serviceListItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  project: projectSchema,
  type: serviceTypeSchema,
  status: serviceStatusSchema,
  /** 最近一次檢查的回應時間（毫秒）；連線失敗或逾時時沒有回應，值是 null */
  responseTimeMs: z.number().nonnegative().nullable(),
  /** 最近 30 天可用率，單位是百分比（0–100） */
  uptime30d: z.number().min(0).max(100),
})
export type ServiceListItem = z.infer<typeof serviceListItemSchema>

/** 把 `a,b` 拆成陣列再逐一驗證；空字串會變成 ['']，視為不合法 */
const commaSeparated = <T extends z.ZodType<unknown, string>>(item: T) =>
  z
    .string()
    .transform((value) => value.split(','))
    .pipe(z.array(item))

/** `GET /backend/services` 的 query，輸入是網址上的字串。沒有帶的篩選條件代表「全部」 */
export const serviceListQuerySchema = z.object({
  status: commaSeparated(serviceStatusSchema).optional(),
  type: commaSeparated(serviceTypeSchema).optional(),
  /** 專案 id */
  project: commaSeparated(z.string().min(1)).optional(),
  q: z.string().trim().optional(),
  sort: serviceSortSchema.default('status'),
  /** 依狀態排序時，asc 是失敗 → 變慢 → 正常 */
  order: sortOrderSchema.default('asc'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().pipe(servicePageSizeSchema).default(20),
})
export type ServiceListQuery = z.infer<typeof serviceListQuerySchema>

/** `GET /backend/services` 的回應 */
export const serviceListResponseSchema = z.object({
  items: z.array(serviceListItemSchema),
  /** 符合篩選條件的總數，不是這一頁的筆數 */
  total: z.number().int().nonnegative(),
  page: z.number().int().min(1),
  pageSize: servicePageSizeSchema,
})
export type ServiceListResponse = z.infer<typeof serviceListResponseSchema>

/** `GET /backend/services/summary` 的回應：所有服務的整體數字，不受篩選影響 */
export const serviceSummaryResponseSchema = z.object({
  up: z.number().int().nonnegative(),
  degraded: z.number().int().nonnegative(),
  down: z.number().int().nonnegative(),
  /** 所有服務 `uptime30d` 的平均，單位是百分比（0–100）；沒有服務時是 null */
  averageUptime30d: z.number().min(0).max(100).nullable(),
  /** 所有服務 `responseTimeMs` 的中位數，不含沒有回應的服務；都沒有回應時間時是 null */
  medianResponseTimeMs: z.number().nonnegative().nullable(),
})
export type ServiceSummaryResponse = z.infer<typeof serviceSummaryResponseSchema>

/** 狀態牆用一個字元代表一個服務，1 萬個服務的回應才不會太大 */
export const SERVICE_STATUS_CODES = {
  up: '0',
  degraded: '1',
  down: '2',
} as const satisfies Record<ServiceStatus, string>

/** `GET /backend/services/status-map` 的回應：每個專案底下所有服務的狀態 */
export const serviceStatusMapResponseSchema = z.object({
  items: z.array(
    z.object({
      project: projectSchema,
      /** 依服務 id 排序，每個字元是一個 `SERVICE_STATUS_CODES` 的值；沒有服務時是空字串 */
      statuses: z.string().regex(/^[012]*$/),
    }),
  ),
})
export type ServiceStatusMapResponse = z.infer<typeof serviceStatusMapResponseSchema>

/** `GET /backend/projects` 的回應，給專案篩選當選項 */
export const projectListResponseSchema = z.object({
  items: z.array(projectSchema),
})
export type ProjectListResponse = z.infer<typeof projectListResponseSchema>
