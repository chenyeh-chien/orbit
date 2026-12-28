import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'

import PlaygroundView from './PlaygroundView.vue'

enableAutoUnmount(afterEach)

const PAGINATION_PATH = '/src/features/services/components/ServiceListPagination.preview.vue'

async function mountPlayground(path?: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/__preview', component: PlaygroundView }],
  })
  await router.push({ path: '/__preview', query: path ? { c: path } : {} })
  const wrapper = mount(PlaygroundView, { global: { plugins: [router] } })
  return { router, wrapper }
}

describe('PlaygroundView', () => {
  it('自動列出預覽檔的名稱和所在資料夾', async () => {
    const { wrapper } = await mountPlayground()

    const link = wrapper.findAll('nav a').find((a) => a.text().includes('ServiceListPagination'))
    expect(link?.text()).toContain('features/services/components')
  })

  it('搜尋時不分大小寫，沒有符合的元件會提示', async () => {
    const { wrapper } = await mountPlayground()
    const search = wrapper.get('input[type="search"]')

    await search.setValue('listpagination')
    expect(wrapper.findAll('nav a')).toHaveLength(1)

    await search.setValue('不存在')
    expect(wrapper.text()).toContain('沒有符合的元件')
  })

  it('點選元件後把檔案路徑寫進網址，且只標示該元件為選中', async () => {
    const { router, wrapper } = await mountPlayground()

    const link = wrapper.findAll('nav a').find((a) => a.text().includes('ServiceListPagination'))
    await link?.trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.query.c).toBe(PAGINATION_PATH)
    const selected = wrapper.findAll('nav a[aria-current="page"]')
    expect(selected.map((a) => a.text())).toEqual([link?.text()])
  })

  it('網址指定的檔案不存在時顯示提示', async () => {
    const { wrapper } = await mountPlayground('/src/Missing.preview.vue')

    expect(wrapper.get('[role="alert"]').text()).toContain('找不到這個預覽檔')
  })
})
