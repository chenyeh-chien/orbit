import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { CircleCheck, CircleX, TriangleAlert } from '@lucide/vue'

import ServiceStatusBadge from './ServiceStatusBadge.vue'

describe('ServiceStatusBadge', () => {
  it.each([
    { status: 'up', label: '正常', variant: 'success', icon: CircleCheck },
    { status: 'degraded', label: '變慢', variant: 'warning', icon: TriangleAlert },
    { status: 'down', label: '失敗', variant: 'danger', icon: CircleX },
  ] as const)(
    '$status 顯示文字「$label」與對應的顏色、圖示',
    ({ status, label, variant, icon }) => {
      const wrapper = mount(ServiceStatusBadge, { props: { status } })

      expect(wrapper.text()).toBe(label)
      expect(wrapper.attributes('data-variant')).toBe(variant)
      expect(wrapper.findAll('svg')).toHaveLength(1)
      expect(wrapper.findComponent(icon).exists()).toBe(true)
    },
  )
})
