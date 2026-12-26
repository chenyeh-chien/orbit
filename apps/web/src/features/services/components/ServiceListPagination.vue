<script setup lang="ts">
import { computed, useId } from 'vue'
import { servicePageSizeSchema } from '@orbit/schema'
import type { ServicePageSize } from '@orbit/schema'
import { ChevronLeft, ChevronRight } from '@lucide/vue'

import { Label } from '@/shared/ui/label'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/shared/ui/pagination'

interface Props {
  total: number
}

const props = defineProps<Props>()
const page = defineModel<number>('page', { required: true })
const pageSize = defineModel<ServicePageSize>('pageSize', { required: true })

const PAGE_SIZE_OPTIONS: ServicePageSize[] = [20, 50, 100]

const selectId = useId()
const rangeText = computed(() => {
  const totalText = `共 ${props.total.toLocaleString('zh-TW')} 筆`
  const start = (page.value - 1) * pageSize.value + 1
  // 沒有資料，或網址上的頁數超過最後一頁
  if (start > props.total) return totalText

  const end = Math.min(start + pageSize.value - 1, props.total)
  return `第 ${start.toLocaleString('zh-TW')}–${end.toLocaleString('zh-TW')} 筆，${totalText}`
})
</script>

<template>
  <div class="flex flex-col items-center gap-4 md:flex-row md:justify-between">
    <p class="text-sm text-muted-foreground tabular-nums">{{ rangeText }}</p>
    <Pagination
      v-model:page="page"
      aria-label="分頁"
      class="mx-0 w-auto"
      :total="total"
      :items-per-page="pageSize"
      :sibling-count="1"
      show-edges
    >
      <PaginationContent v-slot="{ items }">
        <PaginationPrevious size="icon" class="p-0!" aria-label="上一頁">
          <ChevronLeft aria-hidden="true" />
        </PaginationPrevious>
        <template v-for="(item, index) in items">
          <PaginationItem
            v-if="item.type === 'page'"
            :key="`page-${item.value}`"
            :value="item.value"
            :is-active="item.value === page"
            :aria-label="`第 ${item.value} 頁`"
            class="tabular-nums"
          >
            {{ item.value }}
          </PaginationItem>
          <PaginationEllipsis v-else :key="`ellipsis-${index}`" :index="index" aria-hidden="true" />
        </template>
        <PaginationNext size="icon" class="p-0!" aria-label="下一頁">
          <ChevronRight aria-hidden="true" />
        </PaginationNext>
      </PaginationContent>
    </Pagination>
    <div class="flex items-center gap-2">
      <Label :for="selectId">每頁筆數</Label>
      <NativeSelect
        :id="selectId"
        :model-value="pageSize"
        @update:model-value="pageSize = servicePageSizeSchema.parse(Number($event))"
      >
        <NativeSelectOption v-for="size in PAGE_SIZE_OPTIONS" :key="size" :value="size">
          {{ size }}
        </NativeSelectOption>
      </NativeSelect>
    </div>
  </div>
</template>
