<script setup lang="ts">
import { ref } from 'vue'
import type { ServicePageSize } from '@orbit/schema'

import ServiceListPagination from './ServiceListPagination.vue'

interface Example {
  title: string
  total: number
  page: number
  pageSize: ServicePageSize
}

const examples = ref<Example[]>([
  { title: '第一頁（不能按上一頁）', total: 240, page: 1, pageSize: 20 },
  { title: '中間頁（前後都有省略號）', total: 240, page: 6, pageSize: 20 },
  { title: '最後一頁（不能按下一頁）', total: 240, page: 12, pageSize: 20 },
  { title: '只有一頁', total: 8, page: 1, pageSize: 20 },
  { title: '沒有資料', total: 0, page: 1, pageSize: 20 },
  { title: '頁數超過最後一頁', total: 40, page: 9, pageSize: 20 },
  { title: '大量資料', total: 10_000, page: 250, pageSize: 20 },
])
</script>

<template>
  <div class="grid gap-8">
    <section v-for="example in examples" :key="example.title" class="grid gap-3">
      <h2 class="text-sm font-medium text-muted-foreground">{{ example.title }}</h2>
      <ServiceListPagination
        v-model:page="example.page"
        v-model:page-size="example.pageSize"
        :total="example.total"
      />
    </section>
  </div>
</template>
