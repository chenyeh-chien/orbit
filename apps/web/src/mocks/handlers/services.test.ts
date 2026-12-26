import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { setupServer } from 'msw/node'
import {
  projectListResponseSchema,
  serviceListResponseSchema,
  serviceStatusMapResponseSchema,
  serviceSummaryResponseSchema,
} from '@orbit/schema'
import type { ServiceListItem } from '@orbit/schema'

import { createServiceDataset } from '../factories/services'
import { createServiceHandlers } from './services'

const blog = { id: 'blog', name: 'Blog' }
const shop = { id: 'shop', name: 'Shop' }

function createService(service: Partial<ServiceListItem> & { id: string }): ServiceListItem {
  return {
    name: service.id,
    project: blog,
    type: 'web',
    status: 'up',
    responseTimeMs: 100,
    uptime30d: 100,
    ...service,
  }
}

const services = [
  createService({ id: 'a', responseTimeMs: 300, uptime30d: 99.9 }),
  createService({ id: 'b', status: 'down', responseTimeMs: null, uptime30d: 90, type: 'api' }),
  createService({
    id: 'c',
    status: 'degraded',
    responseTimeMs: 2000,
    uptime30d: 98,
    project: shop,
  }),
  createService({ id: 'd', name: 'Checkout', project: shop, type: 'pwa' }),
]

const server = setupServer(...createServiceHandlers({ projects: [blog, shop], services }))

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())

const request = (path: string) => fetch(new URL(path, location.href))

async function list(search = '') {
  const response = await request(`/backend/services${search}`)
  return serviceListResponseSchema.parse(await response.json())
}

async function listIds(search = '') {
  return (await list(search)).items.map((service) => service.id)
}

describe('GET /backend/services', () => {
  it('預設依失敗 → 變慢 → 正常排序', async () => {
    expect(await listIds()).toEqual(['b', 'c', 'a', 'd'])
  })

  it.each([
    ['依狀態', '?status=down,degraded', ['b', 'c']],
    ['依類型', '?type=api,pwa', ['b', 'd']],
    ['依專案', '?project=shop', ['c', 'd']],
    ['關鍵字比對服務名稱，不分大小寫', '?q=CHECK', ['d']],
    ['關鍵字比對專案名稱', '?q=shop', ['c', 'd']],
    ['多個條件要同時符合', '?project=shop&status=up', ['d']],
    ['沒有符合的服務', '?q=nothing', []],
  ])('篩選：%s', async (_, search, expected) => {
    expect(await listIds(search)).toEqual(expected)
  })

  it.each([
    ['回應時間升冪，沒有回應時間的排最後', '?sort=responseTime&order=asc', ['d', 'a', 'c', 'b']],
    ['回應時間降冪，沒有回應時間的仍排最後', '?sort=responseTime&order=desc', ['c', 'a', 'd', 'b']],
    ['可用率升冪', '?sort=uptime&order=asc', ['b', 'c', 'a', 'd']],
    ['狀態降冪', '?sort=status&order=desc', ['a', 'd', 'c', 'b']],
  ])('排序：%s', async (_, search, expected) => {
    expect(await listIds(search)).toEqual(expected)
  })

  it('超過最後一頁時回傳空的列表，總數不變', async () => {
    expect(await list('?page=2')).toEqual({ items: [], total: 4, page: 2, pageSize: 20 })
  })

  it('不合法的 query 回 400', async () => {
    expect((await request('/backend/services?page=0')).status).toBe(400)
  })
})

describe('分頁', () => {
  it('依序翻完所有頁，每個服務剛好出現一次', async () => {
    const dataset = createServiceDataset({ serviceCount: 45 })
    server.use(...createServiceHandlers(dataset))

    const pages = [await listIds('?page=1'), await listIds('?page=2'), await listIds('?page=3')]
    server.resetHandlers()

    expect(pages.map((page) => page.length)).toEqual([20, 20, 5])
    expect(pages.flat().sort()).toEqual(dataset.services.map((service) => service.id))
  })
})

describe('GET /backend/services/summary', () => {
  async function getSummary(services?: ServiceListItem[]) {
    if (services) server.use(...createServiceHandlers({ projects: [blog], services }))
    const response = await request('/backend/services/summary')
    server.resetHandlers()
    return serviceSummaryResponseSchema.parse(await response.json())
  }

  it('回傳各狀態的數量', async () => {
    expect(await getSummary()).toMatchObject({ up: 2, degraded: 1, down: 1 })
  })

  it('可用率是所有服務的平均', async () => {
    const summary = await getSummary([
      createService({ id: 'a', uptime30d: 99 }),
      createService({ id: 'b', uptime30d: 98 }),
    ])

    expect(summary.averageUptime30d).toBe(98.5)
  })

  it.each([
    ['奇數個取中間的值，並略過沒有回應時間的服務', [2000, 300, null, 90], 300],
    ['偶數個取中間兩個的平均', [100, 90, 2000, 200], 150],
    ['都沒有回應時間時是 null', [null, null], null],
  ])('回應時間中位數：%s', async (_, times, expected) => {
    const summary = await getSummary(
      times.map((responseTimeMs, index) => createService({ id: String(index), responseTimeMs })),
    )

    expect(summary.medianResponseTimeMs).toBe(expected)
  })

  it('沒有服務時，可用率和回應時間都是 null', async () => {
    expect(await getSummary([])).toEqual({
      up: 0,
      degraded: 0,
      down: 0,
      averageUptime30d: null,
      medianResponseTimeMs: null,
    })
  })
})

describe('GET /backend/services/status-map', () => {
  async function getStatusMap() {
    const response = await request('/backend/services/status-map')
    return serviceStatusMapResponseSchema.parse(await response.json())
  }

  it('依專案回傳每個服務的狀態代碼，順序和服務 id 相同', async () => {
    expect(await getStatusMap()).toEqual({
      items: [
        { project: blog, statuses: '02' },
        { project: shop, statuses: '10' },
      ],
    })
  })

  it('沒有服務的專案也會回傳', async () => {
    server.use(...createServiceHandlers({ projects: [blog], services: [] }))
    const statusMap = await getStatusMap()
    server.resetHandlers()

    expect(statusMap).toEqual({ items: [{ project: blog, statuses: '' }] })
  })
})

describe('GET /backend/projects', () => {
  it('回傳所有專案', async () => {
    const response = await request('/backend/projects')

    expect(projectListResponseSchema.parse(await response.json())).toEqual({ items: [blog, shop] })
  })
})
