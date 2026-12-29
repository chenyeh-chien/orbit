<script setup lang="ts">
import type { ServiceListItem } from '@orbit/schema'
import { ref } from 'vue'

import type { ServiceSorting } from '../types'
import ServiceTable from './ServiceTable.vue'

const SERVICES: ServiceListItem[] = [
  {
    id: 's1',
    name: 'Short Link Webhook',
    project: { id: 'p1', name: 'Short Link' },
    type: 'api',
    status: 'down',
    responseTimeMs: 212,
    uptime30d: 99.12,
  },
  {
    id: 's2',
    name: 'Ledger 匯出 API',
    project: { id: 'p2', name: 'Ledger' },
    type: 'api',
    status: 'down',
    responseTimeMs: null,
    uptime30d: 98.41,
  },
  {
    id: 's3',
    name: 'Quiz Room 首頁',
    project: { id: 'p3', name: 'Quiz Room' },
    type: 'web',
    status: 'degraded',
    responseTimeMs: 1760,
    uptime30d: 99.71,
  },
  {
    id: 's4',
    name: '名稱很長的服務，用來確認文字會換行，不會蓋到右邊的專案、狀態和數字欄位',
    project: { id: 'p4', name: '名稱也很長的專案，同樣要能換行' },
    type: 'pwa',
    status: 'up',
    responseTimeMs: 122,
    uptime30d: 100,
  },
]

const sorting = ref<ServiceSorting>({ sort: 'status', order: 'asc' })
</script>

<template>
  <div class="grid gap-8">
    <section class="grid gap-2">
      <h2 class="text-sm text-muted-foreground">有資料（點表頭只切換排序狀態，資料由 API 排序）</h2>
      <ServiceTable v-model:sorting="sorting" :services="SERVICES" />
    </section>
    <section class="grid gap-2">
      <h2 class="text-sm text-muted-foreground">沒有資料</h2>
      <ServiceTable v-model:sorting="sorting" :services="[]" />
    </section>
  </div>
</template>
