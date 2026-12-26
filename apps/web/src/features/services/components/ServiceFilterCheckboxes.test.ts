import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import { SERVICE_STATUS_OPTIONS } from '../constants'
import ServiceFilterCheckboxes from './ServiceFilterCheckboxes.vue'

type Selected = ('down' | 'degraded' | 'up')[] | undefined

function mountStatus(modelValue: Selected) {
  const wrapper = mount(ServiceFilterCheckboxes, {
    props: { legend: '狀態', options: SERVICE_STATUS_OPTIONS, modelValue },
  })
  const getCheckbox = (label: string) => {
    const id = wrapper
      .findAll('label')
      .find((item) => item.text() === label)
      ?.attributes('for')
    return wrapper.get(`[id="${id}"]`)
  }
  return { wrapper, getCheckbox }
}

describe('ServiceFilterCheckboxes', () => {
  it('已選的項目顯示為勾選', () => {
    const { getCheckbox } = mountStatus(['down'])

    expect(getCheckbox('失敗').attributes('aria-checked')).toBe('true')
    expect(getCheckbox('正常').attributes('aria-checked')).toBe('false')
  })

  it('加選時依選項順序排列，不受點擊順序影響', async () => {
    const { wrapper, getCheckbox } = mountStatus(['up'])

    await getCheckbox('失敗').trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([[['down', 'up']]])
  })

  it('取消最後一個選項時，回到不篩選', async () => {
    const { wrapper, getCheckbox } = mountStatus(['down'])

    await getCheckbox('失敗').trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([[undefined]])
  })
})
