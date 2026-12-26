import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { VueQueryPlugin } from '@tanstack/vue-query'

import App from './App.vue'
import router from './router'
import { dataMode } from './shared/data-mode'
import './style.css'

async function startDemoMode() {
  // 動態 import：真實模式不會下載 MSW 和示範資料
  const { worker } = await import('./mocks/browser')
  await worker.start({ onUnhandledFrame: 'bypass', quiet: import.meta.env.PROD })
}

async function bootstrap() {
  if (dataMode === 'demo') {
    try {
      // 等 worker 就緒才掛載畫面，第一批請求才攔截得到
      await startDemoMode()
    } catch (error) {
      // 瀏覽器不支援 service worker 時仍要顯示畫面，由列表的錯誤狀態告知使用者
      console.error('示範模式啟動失敗', error)
    }
  }

  const app = createApp(App)
  app.use(createPinia())
  app.use(router)
  app.use(VueQueryPlugin)
  app.mount('#app')
}

void bootstrap()
