<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router'
import { Orbit } from '@lucide/vue'

import { cn } from '@/shared/lib/utils'
import AppNavigation from '@/shared/navigation/AppNavigation.vue'
import AppNavigationSheet from '@/shared/navigation/AppNavigationSheet.vue'
import ThemeToggle from '@/shared/theme/ThemeToggle.vue'

const route = useRoute()
</script>

<template>
  <RouterView v-if="route.meta.hideLayout" />
  <!-- 到 lg 才固定顯示側邊選單：md 扣掉選單後約 560px，放不下服務列表的表格 -->
  <div v-else class="lg:flex">
    <aside
      :class="
        cn(
          'sticky top-0 hidden h-dvh w-52 shrink-0 flex-col gap-4 overflow-y-auto lg:flex',
          'border-r bg-sidebar p-3 text-sidebar-foreground',
        )
      "
    >
      <p class="flex h-10 items-center gap-2 px-3 text-lg font-semibold">
        <Orbit aria-hidden="true" class="size-5" />
        Orbit
      </p>
      <AppNavigation />
    </aside>
    <div class="min-w-0 flex-1">
      <header class="flex items-center gap-1 border-b px-4 py-2">
        <p class="flex items-center gap-2 text-lg font-semibold lg:hidden">
          <Orbit aria-hidden="true" class="size-5" />
          Orbit
        </p>
        <ThemeToggle class="ml-auto" />
        <div class="lg:hidden">
          <AppNavigationSheet />
        </div>
      </header>
      <RouterView />
    </div>
  </div>
</template>
