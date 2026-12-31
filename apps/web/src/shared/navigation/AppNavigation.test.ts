import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'

import AppNavigation from './AppNavigation.vue'

enableAutoUnmount(afterEach)

async function mountNavigation(path: string) {
  const page = { template: '<div />' }
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: page },
      { path: '/services', component: page },
    ],
  })
  await router.push(path)
  return mount(AppNavigation, { global: { plugins: [router] } })
}

describe('AppNavigation', () => {
  it('依序列出總覽和服務', async () => {
    const wrapper = await mountNavigation('/')

    const links = wrapper.findAll('nav a')
    expect(links.map((link) => [link.text(), link.attributes('href')])).toEqual([
      ['總覽', '/'],
      ['服務', '/services'],
    ])
  })

  it.each([
    { path: '/', label: '總覽' },
    { path: '/services', label: '服務' },
    { path: '/services?status=down&page=2', label: '服務' },
  ])('在 $path 只把「$label」標示為目前頁面', async ({ path, label }) => {
    const wrapper = await mountNavigation(path)

    const current = wrapper.findAll('a[aria-current="page"]')
    expect(current.map((link) => link.text())).toEqual([label])
  })
})
