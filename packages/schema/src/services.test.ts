import { describe, expect, it } from 'vitest'

import {
  SERVICE_STATUS_CODES,
  serviceListItemSchema,
  serviceListQuerySchema,
  serviceStatusMapResponseSchema,
} from './services'

describe('serviceListQuerySchema', () => {
  it('沒有帶任何參數時使用預設值', () => {
    expect(serviceListQuerySchema.parse({})).toEqual({
      sort: 'status',
      order: 'asc',
      page: 1,
      pageSize: 20,
    })
  })

  it('把網址上的字串轉成陣列和數字', () => {
    const query = {
      status: 'down,degraded',
      type: 'pwa',
      project: 'p1,p2',
      q: ' blog ',
      sort: 'uptime',
      order: 'desc',
      page: '2',
      pageSize: '50',
    }

    expect(serviceListQuerySchema.parse(query)).toEqual({
      status: ['down', 'degraded'],
      type: ['pwa'],
      project: ['p1', 'p2'],
      q: 'blog',
      sort: 'uptime',
      order: 'desc',
      page: 2,
      pageSize: 50,
    })
  })

  it.each([
    { status: '' },
    { status: 'down,unknown' },
    { status: 'down,' },
    { type: 'http' },
    { project: '' },
    { sort: 'name' },
    { order: 'up' },
    { page: '' },
    { page: '0' },
    { page: '1.5' },
    { page: 'abc' },
    { pageSize: '30' },
  ])('拒絕不合法的值：%o', (query) => {
    expect(serviceListQuerySchema.safeParse(query).success).toBe(false)
  })
})

describe('serviceListItemSchema', () => {
  const item = {
    id: 's1',
    name: 'Blog API',
    project: { id: 'p1', name: 'Blog' },
    type: 'api',
    status: 'down',
    responseTimeMs: null,
    uptime30d: 100,
  }

  it('接受沒有回應時間的服務', () => {
    expect(serviceListItemSchema.safeParse(item).success).toBe(true)
  })

  it.each([-0.01, 100.01])('拒絕超出 0–100 的可用率：%s', (uptime30d) => {
    expect(serviceListItemSchema.safeParse({ ...item, uptime30d }).success).toBe(false)
  })
})

describe('serviceStatusMapResponseSchema', () => {
  const parse = (statuses: string) =>
    serviceStatusMapResponseSchema.safeParse({
      items: [{ project: { id: 'p1', name: 'Blog' }, statuses }],
    })

  it('接受所有狀態代碼，以及沒有服務的專案', () => {
    expect(parse(Object.values(SERVICE_STATUS_CODES).join('')).success).toBe(true)
    expect(parse('').success).toBe(true)
  })

  it.each(['3', '0 1', 'up'])('拒絕未定義的狀態代碼：%s', (statuses) => {
    expect(parse(statuses).success).toBe(false)
  })
})
