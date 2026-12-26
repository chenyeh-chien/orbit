import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import ServiceListPagination from './ServiceListPagination.vue'

const mountPagination = (props: { total: number; page: number }) =>
  mount(ServiceListPagination, { props: { pageSize: 20, ...props } })

describe('ServiceListPagination', () => {
  it.each([
    ['第一頁', { total: 45, page: 1 }, '第 1–20 筆，共 45 筆'],
    ['最後一頁不滿一頁', { total: 45, page: 3 }, '第 41–45 筆，共 45 筆'],
    ['沒有資料', { total: 0, page: 1 }, '共 0 筆'],
    ['頁數超過最後一頁', { total: 45, page: 9 }, '共 45 筆'],
  ])('%s的範圍文字', (_, props, expected) => {
    expect(mountPagination(props).get('p').text()).toBe(expected)
  })

  it('按下一頁', async () => {
    const wrapper = mountPagination({ total: 45, page: 1 })

    await wrapper.get('[aria-label="下一頁"]').trigger('click')

    expect(wrapper.emitted('update:page')).toEqual([[2]])
  })

  it('第一頁不能按上一頁，最後一頁不能按下一頁', () => {
    const first = mountPagination({ total: 45, page: 1 })
    const last = mountPagination({ total: 45, page: 3 })

    expect(first.get('[aria-label="上一頁"]').attributes('disabled')).toBeDefined()
    expect(last.get('[aria-label="下一頁"]').attributes('disabled')).toBeDefined()
  })

  it('標示目前所在的頁', () => {
    const current = mountPagination({ total: 45, page: 2 }).get('[aria-current="page"]')

    expect(current.attributes('aria-label')).toBe('第 2 頁')
  })

  it('變更每頁筆數', async () => {
    const wrapper = mountPagination({ total: 45, page: 1 })

    await wrapper.get('select').setValue(50)

    expect(wrapper.emitted('update:pageSize')).toEqual([[50]])
  })
})
