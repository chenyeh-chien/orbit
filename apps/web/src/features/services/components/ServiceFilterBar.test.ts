import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'

import type { ServiceFilters } from '../types'
import ServiceFilterBar from './ServiceFilterBar.vue'

enableAutoUnmount(afterEach)

const mountBar = (modelValue: ServiceFilters) =>
  mount(ServiceFilterBar, {
    props: { projects: [{ id: 'blog', name: 'Blog' }], modelValue },
    attachTo: document.body,
  })

describe('ServiceFilterBar', () => {
  it('輸入關鍵字時，保留其他篩選條件', async () => {
    const wrapper = mountBar({ status: ['down'] })

    await wrapper.get('input[type="search"]').setValue('blog')

    expect(wrapper.emitted('update:modelValue')).toEqual([[{ status: ['down'], q: 'blog' }]])
  })

  it('清空關鍵字時，回到不篩選', async () => {
    const wrapper = mountBar({ q: 'blog' })

    await wrapper.get('input[type="search"]').setValue('')

    expect(wrapper.emitted('update:modelValue')).toEqual([[{ q: undefined }]])
  })

  it('專案按鈕顯示已選的數量', () => {
    expect(mountBar({ project: ['blog'] }).text()).toContain('專案（已選 1 個）')
    expect(mountBar({}).text()).not.toContain('已選')
  })
})
