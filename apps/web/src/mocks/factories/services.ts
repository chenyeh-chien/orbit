import { Faker, en } from '@faker-js/faker'
import type { Project, ServiceListItem, ServiceStatus, ServiceType } from '@orbit/schema'

import type { DemoDataSize } from '@/shared/data-mode'

export interface ServiceDataset {
  projects: Project[]
  services: ServiceListItem[]
}

interface CreateServiceDatasetOptions {
  serviceCount?: number
  projectCount?: number
  degradedCount?: number
  downCount?: number
  seed?: number
}

/** 示範模式可以切換的兩種資料量 */
export const DEMO_DATASET_OPTIONS = {
  small: { serviceCount: 240, projectCount: 12 },
  large: { serviceCount: 10_000, projectCount: 40 },
} as const satisfies Record<DemoDataSize, CreateServiceDatasetOptions>

const TYPE_LABELS: Record<ServiceType, string> = { web: '前端', api: 'API', pwa: 'PWA' }

function createProjects(faker: Faker, count: number): Project[] {
  return Array.from({ length: count }, (_, index) => {
    const number = String(index + 1).padStart(2, '0')
    // 編號確保名稱不重複，篩選時才分得出來
    return { id: `project-${number}`, name: `${faker.commerce.productAdjective()} ${number}` }
  })
}

function createResponseTime(faker: Faker, status: ServiceStatus): number | null {
  if (status === 'up') return faker.number.int({ min: 40, max: 800 })
  if (status === 'degraded') return faker.number.int({ min: 1500, max: 5000 })
  // 失敗分兩種：連不上（沒有回應時間），或有回應但內容錯誤
  return faker.datatype.boolean() ? null : faker.number.int({ min: 40, max: 5000 })
}

function createUptime(faker: Faker, status: ServiceStatus): number {
  const min = { up: 99, degraded: 97, down: 90 }[status]
  return faker.number.float({ min, max: status === 'up' ? 100 : 99.9, fractionDigits: 2 })
}

/** 異常數量固定，不隨服務數量增加；按比例產生的話，1 萬個服務的前幾頁會全是失敗 */
function createStatuses(
  faker: Faker,
  serviceCount: number,
  downCount: number,
  degradedCount: number,
): ServiceStatus[] {
  const statuses = Array.from({ length: serviceCount }, (): ServiceStatus => 'up')
  const abnormalIndexes = faker.helpers.arrayElements(
    [...statuses.keys()],
    downCount + degradedCount,
  )
  abnormalIndexes.forEach((serviceIndex, order) => {
    statuses[serviceIndex] = order < downCount ? 'down' : 'degraded'
  })
  return statuses
}

/** 同樣的參數每次都產生一樣的資料，測試與分享的連結才能得到相同結果 */
export function createServiceDataset({
  serviceCount = DEMO_DATASET_OPTIONS.small.serviceCount,
  projectCount = DEMO_DATASET_OPTIONS.small.projectCount,
  degradedCount = 9,
  downCount = 3,
  seed = 1,
}: CreateServiceDatasetOptions = {}): ServiceDataset {
  // 使用獨立的實例，不受其他地方呼叫 faker 的次數影響
  const faker = new Faker({ locale: en, seed })
  const projects = createProjects(faker, projectCount)

  const statuses = createStatuses(faker, serviceCount, downCount, degradedCount)

  const services = statuses.map((status, index): ServiceListItem => {
    const number = String(index + 1).padStart(5, '0')
    const project = faker.helpers.arrayElement(projects)
    const type = faker.helpers.arrayElement<ServiceType>(['web', 'api', 'pwa'])

    return {
      id: `service-${number}`,
      name: `${project.name} ${TYPE_LABELS[type]} ${number}`,
      project,
      type,
      status,
      responseTimeMs: createResponseTime(faker, status),
      uptime30d: createUptime(faker, status),
    }
  })

  return { projects, services }
}
