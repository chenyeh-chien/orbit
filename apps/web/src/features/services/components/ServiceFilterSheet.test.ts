import { afterEach, describe, expect, it } from 'vitest'
import { DOMWrapper, enableAutoUnmount, mount } from '@vue/test-utils'

import type { ServiceFilters } from '../types'
import ServiceFilterSheet from './ServiceFilterSheet.vue'

enableAutoUnmount(afterEach)

const page = new DOMWrapper(document.body)

function mountSheet(modelValue: ServiceFilters = {}, projects = [{ id: 'blog', name: 'Blog' }]) {
  return mount(ServiceFilterSheet, {
    props: {
      projects,
      modelValue,
      sorting: { sort: 'status', order: 'asc' },
    },
    attachTo: document.body,
  })
}

/** 面板會掛在 body 底下，所以從整個頁面找 */
function getByLabel(label: string) {
  const id = page
    .findAll('label')
    .find((item) => item.text() === label)
    ?.attributes('for')
  return page.get(`[id="${id}"]`)
}

describe('ServiceFilterSheet', () => {
  it('按鈕顯示使用中的篩選數量', () => {
    expect(
      mountSheet({ status: ['down'], type: ['api'] })
        .get('button')
        .text(),
    ).toBe('篩選與排序（2）')
  })

  it('在面板勾選後立即更新，不需要按套用', async () => {
    const wrapper = mountSheet({ q: 'blog' })
    await wrapper.get('button').trigger('click')

    await getByLabel('失敗').trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([[{ q: 'blog', status: ['down'] }]])
  })

  it('在面板變更排序', async () => {
    const wrapper = mountSheet()
    await wrapper.get('button').trigger('click')

    await getByLabel('排序依據').setValue('uptime')

    expect(wrapper.emitted('update:sorting')).toEqual([[{ sort: 'uptime', order: 'asc' }]])
  })

  it('沒有任何專案時，不顯示專案篩選', async () => {
    const wrapper = mountSheet({}, [])
    await wrapper.get('button').trigger('click')

    expect(page.findAll('legend').map((legend) => legend.text())).toEqual(['狀態', '類型'])
  })
})
