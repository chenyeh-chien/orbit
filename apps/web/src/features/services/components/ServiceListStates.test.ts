import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import ServiceListEmpty from './ServiceListEmpty.vue'
import ServiceListError from './ServiceListError.vue'
import ServiceListSkeleton from './ServiceListSkeleton.vue'

describe('列表的載入中、沒有資料、錯誤畫面', () => {
  it('載入中會告知螢幕報讀器', () => {
    expect(mount(ServiceListSkeleton).get('[role="status"]').text()).toBe('服務列表載入中')
  })

  it('沒有資料時說明原因', () => {
    expect(mount(ServiceListEmpty).text()).toContain('沒有符合條件的服務')
  })

  it('錯誤時顯示訊息，按重試會發出 retry', async () => {
    const wrapper = mount(ServiceListError)
    expect(wrapper.get('[role="alert"]').text()).toContain('無法載入服務列表')

    await wrapper.get('button').trigger('click')

    expect(wrapper.emitted('retry')).toHaveLength(1)
  })
})
