import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import { StatusBadge } from '@/shared/ui/status-badge'
import ServiceStatusBadge from './ServiceStatusBadge.vue'

describe('ServiceStatusBadge', () => {
  // 不寫出完整的顏色 class：Tailwind 也會掃描測試檔，會產生元件漏寫的 class 而蓋掉問題
  it.each([
    ['up', '正常', 'success', 'lucide-circle-check'],
    ['degraded', '變慢', 'warning', 'lucide-clock'],
    ['down', '失敗', 'danger', 'lucide-circle-x'],
  ] as const)('%s 顯示文字「%s」與對應的顏色、圖示', (status, label, variant, iconClass) => {
    const wrapper = mount(ServiceStatusBadge, { props: { status } })

    expect(wrapper.text()).toBe(label)
    expect(wrapper.getComponent(StatusBadge).props('variant')).toBe(variant)
    expect(wrapper.get('svg').classes()).toContain(iconClass)
  })
})
