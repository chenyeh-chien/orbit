import { afterEach, describe, expect, it } from 'vitest'
import { DOMWrapper, enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'

import AppNavigationSheet from './AppNavigationSheet.vue'

enableAutoUnmount(afterEach)

/** 面板會掛在 body 底下，所以從整個頁面找 */
const page = new DOMWrapper(document.body)
const isSheetOpen = () => page.find('[role="dialog"]').exists()

async function openSheet() {
  const view = { template: '<div />' }
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: view },
      { path: '/services', component: view },
    ],
  })
  await router.push('/')
  const wrapper = mount(AppNavigationSheet, {
    global: { plugins: [router] },
    attachTo: document.body,
  })
  await wrapper.get('button[aria-label="開啟選單"]').trigger('click')
  return router
}

async function clickLink(label: string) {
  const link = page.findAll('nav a').find((item) => item.text() === label)
  await link?.trigger('click')
  await flushPromises()
}

describe('AppNavigationSheet', () => {
  it('按下按鈕後展開選單，再按關閉收起', async () => {
    await openSheet()
    expect(page.findAll('nav a').map((link) => link.text())).toEqual(['總覽', '服務'])

    await page.get('button[aria-label="關閉選單"]').trigger('click')
    expect(isSheetOpen()).toBe(false)
  })

  it('點選其他頁面後換頁並收起選單', async () => {
    const router = await openSheet()

    await clickLink('服務')

    expect(router.currentRoute.value.path).toBe('/services')
    expect(isSheetOpen()).toBe(false)
  })

  it('點選目前頁面也會收起選單', async () => {
    await openSheet()

    await clickLink('總覽')

    expect(isSheetOpen()).toBe(false)
  })
})
