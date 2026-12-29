import { describe, expect, it } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import type { ServiceListItem } from '@orbit/schema'

import { createServiceDataset } from '@/mocks/factories/services'
import type { ServiceSorting } from '../types'
import ServiceTable from './ServiceTable.vue'

const { services } = createServiceDataset({ serviceCount: 3 })

function mountTable(
  items: ServiceListItem[] = services,
  sorting: ServiceSorting = { sort: 'status', order: 'asc' },
) {
  return mount(ServiceTable, {
    props: { services: items, sorting },
    global: { stubs: { RouterLink: RouterLinkStub } },
  })
}

describe('ServiceTable', () => {
  it('每列顯示名稱、專案、狀態、最近回應時間、30 天可用率', () => {
    const service: ServiceListItem = {
      id: 's1',
      name: 'Blog API',
      project: { id: 'p1', name: 'Blog' },
      type: 'api',
      status: 'down',
      responseTimeMs: null,
      uptime30d: 98.5,
    }

    const cells = mountTable([service]).findAll('tbody td')

    expect(cells.map((cell) => cell.text())).toEqual(['Blog API', 'Blog', '失敗', '—', '98.50%'])
  })

  it('名稱連到服務詳情', () => {
    const links = mountTable().findAllComponents(RouterLinkStub)

    expect(links.map((link) => link.props('to'))).toEqual(
      services.map((service) => `/services/${service.id}`),
    )
  })

  it('只有目前排序的欄位標示排序方向', () => {
    const headers = mountTable(services, { sort: 'uptime', order: 'desc' }).findAll('th')

    expect(headers.map((header) => header.attributes('aria-sort'))).toEqual([
      undefined,
      undefined,
      'none',
      'none',
      'descending',
    ])
  })

  it('只有狀態、最近回應時間、30 天可用率可以點擊排序', () => {
    const buttons = mountTable().findAll('th button')

    expect(buttons.map((button) => button.text())).toEqual(['狀態', '最近回應時間', '30 天可用率'])
  })

  it.each([
    ['點其他欄位，從升冪開始', { sort: 'status', order: 'desc' }, 'asc'],
    ['再點同一欄，改成降冪', { sort: 'uptime', order: 'asc' }, 'desc'],
    ['已經是降冪，改回升冪', { sort: 'uptime', order: 'desc' }, 'asc'],
  ] as const)('%s', async (_, sorting, expectedOrder) => {
    const wrapper = mountTable(services, sorting)

    const button = wrapper.findAll('th button').find((item) => item.text() === '30 天可用率')
    await button?.trigger('click')

    expect(wrapper.emitted('update:sorting')).toEqual([[{ sort: 'uptime', order: expectedOrder }]])
  })

  it('沒有資料時只有表頭', () => {
    const wrapper = mountTable([])

    expect(wrapper.findAll('th')).toHaveLength(5)
    expect(wrapper.findAll('tbody tr')).toHaveLength(0)
  })
})
