import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

const STORAGE_KEY = 'orbit-demo-data-size'

/** 重新載入模組，模擬重新整理頁面 */
async function loadDemoDataSize() {
  vi.resetModules()
  return (await import('./demoDataSize')).demoDataSize
}

describe('demoDataSize', () => {
  beforeEach(() => localStorage.clear())

  it('沒有選過時是 small', async () => {
    expect((await loadDemoDataSize()).value).toBe('small')
  })

  it('重新載入後保留上次的選擇', async () => {
    const demoDataSize = await loadDemoDataSize()
    demoDataSize.value = 'large'
    await nextTick()

    expect((await loadDemoDataSize()).value).toBe('large')
  })

  it('儲存的值不合法時改用 small', async () => {
    localStorage.setItem(STORAGE_KEY, 'huge')

    expect((await loadDemoDataSize()).value).toBe('small')
  })
})
