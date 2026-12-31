<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { LayoutGrid, List } from '@lucide/vue'

import { cn } from '@/shared/lib/utils'

// 只放已經做好的頁面，範圍見 docs/features/overview.md
const NAVIGATION_ITEMS = [
  { path: '/', label: '總覽', icon: LayoutGrid },
  { path: '/services', label: '服務', icon: List },
]
</script>

<template>
  <nav aria-label="主選單">
    <ul class="grid gap-1">
      <li v-for="item in NAVIGATION_ITEMS" :key="item.path">
        <!-- 目前頁面的 aria-current="page" 由 RouterLink 加上，樣式直接依它判斷 -->
        <RouterLink
          :to="item.path"
          :class="
            cn(
              'flex h-10 items-center gap-3 rounded-lg px-3 text-sm text-muted-foreground',
              'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
              'focus-visible:outline-2 focus-visible:outline-foreground',
              'aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-semibold',
              'aria-[current=page]:text-sidebar-accent-foreground',
            )
          "
        >
          <component :is="item.icon" aria-hidden="true" class="size-4 shrink-0" />
          {{ item.label }}
        </RouterLink>
      </li>
    </ul>
  </nav>
</template>
