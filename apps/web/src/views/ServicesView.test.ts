import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'

import ServicesView from './ServicesView.vue'

describe('ServicesView', () => {
  it('顯示標題', () => {
    const wrapper = mount(ServicesView)
    expect(wrapper.get('h1').text()).toBe('服務')
  })
})
