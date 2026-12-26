import { delay, http, HttpResponse } from 'msw'
import { SERVICE_STATUS_CODES, serviceListQuerySchema } from '@orbit/schema'
import type {
  ProjectListResponse,
  ServiceListItem,
  ServiceListQuery,
  ServiceListResponse,
  ServiceStatus,
  ServiceStatusMapResponse,
  ServiceSummaryResponse,
} from '@orbit/schema'

import type { ServiceDataset } from '../factories/services'

/** 數字越小越需要處理，升冪時排在越前面 */
const STATUS_RANK: Record<ServiceStatus, number> = { down: 0, degraded: 1, up: 2 }

const SORT_VALUE = {
  status: (service: ServiceListItem) => STATUS_RANK[service.status],
  responseTime: (service: ServiceListItem) => service.responseTimeMs,
  uptime: (service: ServiceListItem) => service.uptime30d,
}

function matchesQuery(service: ServiceListItem, query: ServiceListQuery): boolean {
  if (query.status && !query.status.includes(service.status)) return false
  if (query.type && !query.type.includes(service.type)) return false
  if (query.project && !query.project.includes(service.project.id)) return false
  if (!query.q) return true

  const keyword = query.q.toLowerCase()
  return [service.name, service.project.name].some((text) => text.toLowerCase().includes(keyword))
}

function compareServices(a: ServiceListItem, b: ServiceListItem, query: ServiceListQuery): number {
  const valueA = SORT_VALUE[query.sort](a)
  const valueB = SORT_VALUE[query.sort](b)

  // 值相同時依 id 排序，換頁才不會重複或漏掉
  if (valueA === valueB) return a.id < b.id ? -1 : 1
  // 沒有回應時間的服務不論升冪或降冪都排最後
  if (valueA === null) return 1
  if (valueB === null) return -1
  return query.order === 'asc' ? valueA - valueB : valueB - valueA
}

function listServices(services: ServiceListItem[], query: ServiceListQuery): ServiceListResponse {
  const matched = services
    .filter((service) => matchesQuery(service, query))
    .sort((a, b) => compareServices(a, b, query))
  const start = (query.page - 1) * query.pageSize

  return {
    items: matched.slice(start, start + query.pageSize),
    total: matched.length,
    page: query.page,
    pageSize: query.pageSize,
  }
}

function average(values: number[]): number | null {
  if (values.length === 0) return null
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

function median(values: number[]): number | null {
  const sorted = [...values].sort((a, b) => a - b)
  const upper = sorted[Math.floor(sorted.length / 2)]
  const lower = sorted[Math.floor((sorted.length - 1) / 2)]
  if (upper === undefined || lower === undefined) return null
  return (lower + upper) / 2
}

function summarizeServices(services: ServiceListItem[]): ServiceSummaryResponse {
  const counts: Record<ServiceStatus, number> = { up: 0, degraded: 0, down: 0 }
  for (const service of services) counts[service.status] += 1

  return {
    ...counts,
    averageUptime30d: average(services.map((service) => service.uptime30d)),
    medianResponseTimeMs: median(
      services.map((service) => service.responseTimeMs).filter((time) => time !== null),
    ),
  }
}

/** `services` 要先依 id 排序，格子的位置才會固定 */
function createStatusMap({ projects, services }: ServiceDataset): ServiceStatusMapResponse {
  const statusesByProject = new Map(projects.map((project) => [project.id, '']))
  for (const { project, status } of services) {
    const statuses = statusesByProject.get(project.id) ?? ''
    statusesByProject.set(project.id, statuses + SERVICE_STATUS_CODES[status])
  }
  return {
    items: projects.map((project) => ({
      project,
      statuses: statusesByProject.get(project.id) ?? '',
    })),
  }
}

/** 資料由外部傳入，測試可以用小量資料 */
export function createServiceHandlers({ projects, services }: ServiceDataset) {
  return [
    http.get('/backend/services', async ({ request }) => {
      // 模擬網路延遲，讓載入中的畫面看得到
      await delay()

      const searchParams = new URL(request.url).searchParams
      const query = serviceListQuerySchema.safeParse(Object.fromEntries(searchParams))
      if (!query.success) {
        return HttpResponse.json({ message: '查詢條件不正確' }, { status: 400 })
      }
      return HttpResponse.json(listServices(services, query.data))
    }),

    http.get('/backend/services/summary', async () => {
      await delay()
      return HttpResponse.json(summarizeServices(services))
    }),

    http.get('/backend/services/status-map', async () => {
      await delay()
      return HttpResponse.json(createStatusMap({ projects, services }))
    }),

    http.get('/backend/projects', async () => {
      await delay()
      return HttpResponse.json({ items: projects } satisfies ProjectListResponse)
    }),
  ]
}
