import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
    },
    {
      path: '/services',
      name: 'services',
      component: () => import('@/views/ServicesView.vue'),
    },
    // 正式環境建置時 DEV 是 false，整段會被移除，預覽頁和預覽檔都不會打包
    ...(import.meta.env.DEV
      ? [
          {
            path: '/__preview',
            name: 'preview',
            component: () => import('@/dev/PlaygroundView.vue'),
            meta: { hideLayout: true },
          },
        ]
      : []),
  ],
})

export default router
