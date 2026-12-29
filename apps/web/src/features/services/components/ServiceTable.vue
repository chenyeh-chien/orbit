<script setup lang="ts">
import { Minus } from '@lucide/vue'
import { TableRow, TableCell } from '@/shared/ui/table'
import { TableContainer } from '@/shared/ui/table-container'
import ServiceStatusBadge from './ServiceStatusBadge.vue'
import type { ServiceStatus } from '@orbit/schema'

interface TableData {
  id: string
  service: string
  project: string
  status: ServiceStatus
  currResTime: string | null
  '30daysUsage': number
}

const headers = ['名稱', '專案', '狀態', '最近回應時間', '30天可用率']
const tableData: TableData[] = [
  {
    id: '1',
    service: 'Short Link Webhook',
    project: 'Short Link',
    status: 'down',
    currResTime: '212ms',
    '30daysUsage': 99.12,
  },
  {
    id: '2',
    service: 'Ledger 匯出API',
    project: 'Ledger',
    status: 'degraded',
    currResTime: null,
    '30daysUsage': 98.41,
  },
]
</script>

<script setup lang="ts"></script>

<template>
  <TableContainer :headers="headers">
    <TableRow
      class="text-[14px] font-normal border-border"
      v-for="data in tableData"
      :key="data.id"
    >
      <TableCell class="text-[14px] font-semibold hover:underline">{{ data.service }}</TableCell>
      <TableCell class="text-muted-foreground">{{ data.project }}</TableCell>
      <TableCell><ServiceStatusBadge :status="data.status" /></TableCell>
      <TableCell>
        <Minus v-if="data.currResTime === null" class="w-4" />
        <template v-else>{{ data.currResTime }}</template>
      </TableCell>
      <TableCell>{{ data['30daysUsage'] }}%</TableCell>
    </TableRow>
  </TableContainer>
</template>
