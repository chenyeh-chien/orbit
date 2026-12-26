import { describe, expect, it } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import type { ServiceListItem } from '@orbit/schema'

import { createServiceDataset } from '@/mocks/factories/services'
import ServiceCardList from './ServiceCardList.vue'

const mountCards = (services: ServiceListItem[]) =>
  mount(ServiceCardList, {
    props: { services },
    global: { stubs: { RouterLink: RouterLinkStub } },
  })

describe('ServiceCardList', () => {
  it('卡片顯示狀態、名稱、最近回應時間、30 天可用率', () => {
    const text = mountCards([
      {
        id: 's1',
        name: 'Blog API',
        project: { id: 'p1', name: 'Blog' },
        type: 'api',
        status: 'degraded',
        responseTimeMs: 2500,
        uptime30d: 99.1,
      },
    ]).text()

    for (const expected of ['變慢', 'Blog API', '2,500 ms', '99.10%']) {
      expect(text).toContain(expected)
    }
  })

  it('整張卡片連到服務詳情', () => {
    const { services } = createServiceDataset({ serviceCount: 2 })
    const links = mountCards(services).findAllComponents(RouterLinkStub)

    expect(links.map((link) => link.props('to'))).toEqual(
      services.map((service) => `/services/${service.id}`),
    )
  })

  it('沒有資料時沒有任何卡片', () => {
    expect(mountCards([]).findAll('li')).toHaveLength(0)
  })
})
