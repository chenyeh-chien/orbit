import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import ServiceSummaryBar from './ServiceSummaryBar.vue'

const getText = (summary: { up: number; degraded: number; down: number }) =>
  mount(ServiceSummaryBar, { props: { summary } }).text()

describe('ServiceSummaryBar', () => {
  it('全部正常時顯示「所有服務正常」', () => {
    expect(getText({ up: 3, degraded: 0, down: 0 })).toContain('所有服務正常')
  })

  it('有異常時顯示三種狀態各幾個', () => {
    const wrapper = mount(ServiceSummaryBar, {
      props: { summary: { up: 9431, degraded: 370, down: 0 } },
    })

    expect(wrapper.findAll('li').map((item) => item.text())).toEqual([
      '失敗0',
      '變慢370',
      '正常9,431',
    ])
    expect(wrapper.text()).not.toContain('所有服務正常')
  })

  it('只有一個服務失敗時，也不能顯示「所有服務正常」', () => {
    expect(getText({ up: 9999, degraded: 0, down: 1 })).not.toContain('所有服務正常')
  })

  it('沒有任何服務時，不顯示「所有服務正常」', () => {
    expect(getText({ up: 0, degraded: 0, down: 0 })).toBe('目前沒有服務')
  })
})
