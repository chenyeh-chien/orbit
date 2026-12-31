import { afterEach, describe, expect, it, vi } from 'vitest'
import { DOMWrapper, enableAutoUnmount, mount } from '@vue/test-utils'

import type { ServiceFilters } from '../types'
import ServiceFilterBar from './ServiceFilterBar.vue'

enableAutoUnmount(afterEach)

const page = new DOMWrapper(document.body)

const mountBar = (modelValue: ServiceFilters, projects = [{ id: 'blog', name: 'Blog' }]) =>
  mount(ServiceFilterBar, {
    props: { projects, modelValue },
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

  it('狀態和類型按鈕也顯示已選的數量', () => {
    const wrapper = mountBar({ status: ['down', 'degraded'], type: ['api'] })

    expect(wrapper.findAll('button').map((button) => button.text())).toEqual([
      '狀態（已選 2 個）',
      '類型（已選 1 個）',
      '專案',
    ])
  })

  it.each([
    { button: '狀態', option: '失敗', expected: { q: 'blog', status: ['down'] } },
    { button: '類型', option: 'API', expected: { q: 'blog', type: ['api'] } },
    { button: '專案', option: 'Blog', expected: { q: 'blog', project: ['blog'] } },
  ])('展開「$button」勾選後，只更新這一項', async ({ button, option, expected }) => {
    const wrapper = mountBar({ q: 'blog' })
    await wrapper
      .findAll('button')
      .find((item) => item.text() === button)
      ?.trigger('click')

    // 彈出視窗會掛在 body 底下，而且不一定在下一個 tick 就出現
    await vi.waitFor(() => page.get('[role="dialog"]'))
    const id = page
      .findAll('label')
      .find((item) => item.text() === option)
      ?.attributes('for')
    await page.get(`[id="${id}"]`).trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([[expected]])
  })

  it('沒有任何專案時，不顯示專案按鈕', () => {
    const wrapper = mountBar({}, [])

    expect(wrapper.findAll('button').map((button) => button.text())).toEqual(['狀態', '類型'])
  })
})
