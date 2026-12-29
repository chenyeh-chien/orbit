<script setup lang="ts">
import type { ServiceListItem, ServiceSort } from '@orbit/schema'
import { ChevronDown, ChevronsUpDown, ChevronUp } from '@lucide/vue'
import { RouterLink } from 'vue-router'

import { cn } from '@/shared/lib/utils'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import { SERVICE_SORT_LABELS } from '../constants'
import type { ServiceSorting } from '../types'
import { formatResponseTime, formatUptime } from '../utils/format'
import ServiceStatusBadge from './ServiceStatusBadge.vue'

interface Column {
  label: string
  /** 沒有值代表這一欄不能排序 */
  sortKey?: ServiceSort
  class: string
}

interface Props {
  services: ServiceListItem[]
}

defineProps<Props>()

const sorting = defineModel<ServiceSorting>('sorting', { required: true })

const COLUMNS: Column[] = [
  { label: '名稱', class: 'w-[36%]' },
  { label: '專案', class: 'w-[16%]' },
  { label: SERVICE_SORT_LABELS.status, sortKey: 'status', class: 'w-[14%]' },
  {
    label: SERVICE_SORT_LABELS.responseTime,
    sortKey: 'responseTime',
    class: 'w-[17%] text-right',
  },
  { label: SERVICE_SORT_LABELS.uptime, sortKey: 'uptime', class: 'w-[17%] text-right' },
]

function getAriaSort(sortKey?: ServiceSort) {
  if (!sortKey) return undefined
  if (sortKey !== sorting.value.sort) return 'none'
  return sorting.value.order === 'asc' ? 'ascending' : 'descending'
}

function getSortIcon(sortKey: ServiceSort) {
  if (sortKey !== sorting.value.sort) return ChevronsUpDown
  return sorting.value.order === 'asc' ? ChevronUp : ChevronDown
}

// 只更新排序條件，不在這裡排資料：列表有分頁，只有 API 看得到全部的服務
function toggleSort(sortKey: ServiceSort) {
  const isAscending = sorting.value.sort === sortKey && sorting.value.order === 'asc'
  sorting.value = { sort: sortKey, order: isAscending ? 'desc' : 'asc' }
}
</script>

<template>
  <!-- 固定欄寬，換頁或篩選後欄位才不會隨內容長度跳動 -->
  <Table class="table-fixed">
    <TableHeader>
      <TableRow class="hover:bg-transparent">
        <TableHead
          v-for="column in COLUMNS"
          :key="column.label"
          :aria-sort="getAriaSort(column.sortKey)"
          :class="cn('h-9.5 pr-3 pl-0 text-[13px] font-normal text-muted-foreground', column.class)"
        >
          <!-- 表格外層會裁切超出的內容，所以 focus 外框往內畫 -->
          <button
            v-if="column.sortKey"
            type="button"
            class="-mx-1 inline-flex h-9 cursor-pointer items-center gap-0.5 rounded-sm px-1 hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground"
            :class="{ 'text-foreground': column.sortKey === sorting.sort }"
            @click="toggleSort(column.sortKey)"
          >
            {{ column.label }}
            <component :is="getSortIcon(column.sortKey)" class="size-3.75" aria-hidden="true" />
          </button>
          <template v-else>{{ column.label }}</template>
        </TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow v-for="service in services" :key="service.id" class="hover:bg-transparent">
        <TableCell class="h-11 pr-3 pl-0 font-semibold break-words whitespace-normal">
          <RouterLink
            :to="`/services/${service.id}`"
            class="rounded-sm hover:underline focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-foreground"
          >
            {{ service.name }}
          </RouterLink>
        </TableCell>
        <TableCell class="pr-3 pl-0 break-words whitespace-normal text-muted-foreground">
          {{ service.project.name }}
        </TableCell>
        <TableCell class="pr-3 pl-0"><ServiceStatusBadge :status="service.status" /></TableCell>
        <TableCell class="pr-3 pl-0 text-right tabular-nums">
          {{ formatResponseTime(service.responseTimeMs) }}
        </TableCell>
        <TableCell class="pr-3 pl-0 text-right tabular-nums">
          {{ formatUptime(service.uptime30d) }}
        </TableCell>
      </TableRow>
    </TableBody>
  </Table>
</template>
