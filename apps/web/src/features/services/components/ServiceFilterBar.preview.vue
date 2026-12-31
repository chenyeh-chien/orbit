<script setup lang="ts">
import { ref } from 'vue'

import type { ServiceFilters } from '../types'
import ServiceFilterBar from './ServiceFilterBar.vue'

const PROJECTS = [
  { id: 'ledger', name: 'Ledger' },
  { id: 'photo-drop', name: 'Photo Drop' },
  { id: 'blog', name: 'Blog' },
]
// 數量多到需要捲動
const MANY_PROJECTS = Array.from({ length: 40 }, (_, index) => ({
  id: `project-${index + 1}`,
  name: `Project ${index + 1}`,
}))

const empty = ref<ServiceFilters>({})
const selected = ref<ServiceFilters>({ status: ['down', 'degraded'], project: ['project-1'] })
const noProjects = ref<ServiceFilters>({})
</script>

<template>
  <div class="grid gap-8">
    <section class="grid gap-2">
      <h2 class="text-muted-foreground text-sm">沒有篩選</h2>
      <ServiceFilterBar v-model="empty" :projects="PROJECTS" />
    </section>
    <section class="grid gap-2">
      <h2 class="text-muted-foreground text-sm">已選狀態和專案，共 40 個專案</h2>
      <ServiceFilterBar v-model="selected" :projects="MANY_PROJECTS" />
      <p class="text-muted-foreground text-sm">{{ selected }}</p>
    </section>
    <section class="grid gap-2">
      <h2 class="text-muted-foreground text-sm">沒有任何專案</h2>
      <ServiceFilterBar v-model="noProjects" :projects="[]" />
    </section>
  </div>
</template>
