import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'

import ThemeToggle from './ThemeToggle.vue'

enableAutoUnmount(afterEach)

const isPageDark = () => document.documentElement.classList.contains('dark')

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.className = ''
  })

  it('按下後切換成暗色，再按一次切回亮色', async () => {
    const button = mount(ThemeToggle).get('button')
    expect(button.attributes('aria-label')).toBe('切換為暗色模式')

    await button.trigger('click')
    expect(isPageDark()).toBe(true)
    expect(button.attributes('aria-label')).toBe('切換為亮色模式')

    await button.trigger('click')
    expect(isPageDark()).toBe(false)
  })

  it('重新載入後保留上次選擇的主題', async () => {
    const first = mount(ThemeToggle)
    await first.get('button').trigger('click')
    first.unmount()
    document.documentElement.className = ''

    mount(ThemeToggle)
    expect(isPageDark()).toBe(true)
  })
})
