import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { h } from 'vue'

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

  it('全部勾選時，送出所有選項的值', async () => {
    const { wrapper, getCheckbox } = mountStatus(['down', 'up'])

    await getCheckbox('變慢').trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([[['down', 'degraded', 'up']]])
  })

  it('已選的值不在選項裡時，下次操作就去掉', async () => {
    const wrapper = mount(ServiceFilterCheckboxes, {
      props: {
        legend: '專案',
        options: [{ value: 'blog', label: 'Blog' }],
        modelValue: ['deleted-project'],
      },
    })

    await wrapper.get('[role="checkbox"]').trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([[['blog']]])
  })

  it('兩組有相同的值時，勾選框的 id 不重複', () => {
    const options = [{ value: 'down', label: '選項' }]
    const wrapper = mount({
      render: () => [
        h(ServiceFilterCheckboxes, { legend: '狀態', options }),
        h(ServiceFilterCheckboxes, { legend: '專案', options }),
      ],
    })

    const ids = wrapper.findAll('[role="checkbox"]').map((item) => item.attributes('id'))

    expect(new Set(ids).size).toBe(2)
  })

  it('標題是整組勾選框的名稱', () => {
    const { wrapper } = mountStatus(undefined)

    expect(wrapper.get('fieldset > legend').text()).toBe('狀態')
  })
})
