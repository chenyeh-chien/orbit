<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { ChevronsUpDown } from '@lucide/vue'
import { TableRow, TableHead, TableCell } from '@/shared/ui/table'
import { TableContainer } from '@/shared/ui/table-container'
import ServiceStatusBadge from './ServiceStatusBadge.vue'
import { formatResponseTime, formatUptime } from '../utils/format.ts'
import type { ServiceStatus } from '@orbit/schema'

// TODO: Need to handle locale
// const HEADERS = ['名稱', '專案', '狀態', '最近回應時間', '30天可用率']
const HEADERS = ['serviceName', 'projectName', 'status', 'responseTime', 'upTime']

export interface TableData {
  id: string
  serviceName: string
  projectName: string
  status: ServiceStatus
  responseTime: number | null
  upTime: number
}

export interface TableSorting {
  column: string
  sort: 'asc' | 'desc'
}

interface Props {
  services: TableData[]
  sorting: TableSorting[]
}

interface Emits {
  (e: 'changeSorting', sorting: TableSorting[]): void
}

const { sorting } = defineProps<Props>()
const emits = defineEmits<Emits>()

const showSortIcon = computed(() => {
  return (header: string) => {
    return isSortable(header) && sorting.some((val) => val.column === header)
  }
})

const isSortable = (header: string) =>
  header === 'status' || header === 'responseTime' || header === 'upTime'
const handleSortColumn = (header: string) => {
  if (!isSortable(header)) {
    return
  }

  const index = sorting.findIndex((val) => val.column === header)
  if (index === -1) {
    emits('changeSorting', [
      ...sorting,
      {
        column: header,
        sort: 'asc',
      },
    ])
    return
  }

  const changedSorting = JSON.parse(JSON.stringify(sorting))
  if (changedSorting[index]!.sort === 'asc') {
    changedSorting[index] = {
      ...changedSorting[index]!,
      sort: 'desc',
    }
  } else if (changedSorting[index]!.sort === 'desc') {
    changedSorting.splice(index, 1)
  }

  emits('changeSorting', changedSorting)
}
</script>

<script setup lang="ts"></script>

<template>
  <TableContainer>
    <template #header>
      <TableRow>
        <TableHead
          class="text-muted-foreground hover:cursor-pointer"
          v-for="header in HEADERS"
          :key="header"
          @click="() => handleSortColumn(header)"
        >
          <div class="flex items-center gap-1">
            <span> {{ header }}</span>
            <ChevronsUpDown v-if="showSortIcon(header)" class="w-3.75" />
          </div>
        </TableHead>
      </TableRow>
    </template>
    <template #body>
      <TableRow
        class="text-[14px] font-normal border-border"
        v-for="data in services"
        :key="data.id"
      >
        <TableCell class="text-[14px] font-semibold hover:underline">
          <RouterLink :to="`/services/${data.id}`">{{ data.serviceName }}</RouterLink>
        </TableCell>
        <TableCell class="text-muted-foreground">{{ data.projectName }}</TableCell>
        <TableCell><ServiceStatusBadge :status="data.status" /></TableCell>
        <TableCell>{{ formatResponseTime(data.responseTime) }}</TableCell>
        <TableCell>{{ formatUptime(data.upTime) }}</TableCell>
      </TableRow>
    </template>
  </TableContainer>
</template>
