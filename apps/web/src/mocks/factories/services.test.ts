import { describe, expect, it } from 'vitest'
import { serviceListItemSchema } from '@orbit/schema'
import type { ServiceStatus } from '@orbit/schema'

import { createServiceDataset, DEMO_DATASET_OPTIONS } from './services'

describe('createServiceDataset', () => {
  it('同樣的參數每次產生一樣的資料', () => {
    expect(createServiceDataset({ serviceCount: 50 })).toEqual(
      createServiceDataset({ serviceCount: 50 }),
    )
  })

  it('不同的 seed 產生不同的資料', () => {
    expect(createServiceDataset({ serviceCount: 50, seed: 2 })).not.toEqual(
      createServiceDataset({ serviceCount: 50, seed: 1 }),
    )
  })

  it.each([
    ['small', 240, 12],
    ['large', 10_000, 40],
  ] as const)('%s 產生 %i 個符合 schema 的服務，id 不重複', (size, serviceCount, projectCount) => {
    const { projects, services } = createServiceDataset(DEMO_DATASET_OPTIONS[size])

    expect(projects).toHaveLength(projectCount)
    expect(services).toHaveLength(serviceCount)
    expect(services.every((service) => serviceListItemSchema.safeParse(service).success)).toBe(true)
    expect(new Set(services.map((service) => service.id)).size).toBe(serviceCount)
  })

  it.each(['small', 'large'] as const)('%s 的異常數量固定：3 個失敗、9 個變慢', (size) => {
    const { services } = createServiceDataset(DEMO_DATASET_OPTIONS[size])
    const count = (status: ServiceStatus) =>
      services.filter((service) => service.status === status).length

    expect(count('down')).toBe(3)
    expect(count('degraded')).toBe(9)
  })

  it('數量為 0 時回傳空陣列', () => {
    expect(createServiceDataset({ serviceCount: 0 }).services).toEqual([])
  })
})
