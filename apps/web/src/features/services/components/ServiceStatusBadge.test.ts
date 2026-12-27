import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import ServiceStatusBadge from './ServiceStatusBadge.vue'

describe('ServiceStatusBadge', () => {
  it.each([
    ['up', '正常'],
    ['degraded', '變慢'],
    ['down', '失敗'],
  ] as const)('%s 顯示文字「%s」與圖示', (status, label) => {
    const wrapper = mount(ServiceStatusBadge, { props: { status } })

    expect(wrapper.text()).toBe(label)
    expect(wrapper.find('svg').exists()).toBe(true)
  })
})
