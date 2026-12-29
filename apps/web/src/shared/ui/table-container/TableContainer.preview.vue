<script setup lang="ts">
import { TableRow, TableCell } from '@/shared/ui/table'
import TableContainer from './TableContainer.vue'

const headers = ['名稱', '專案', '狀態', '最近回應時間', '30天可用率']
const tableData = [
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
    status: 'down',
    currResTime: null,
    '30daysUsage': 98.41,
  },
]
</script>

<script setup lang="ts"></script>

<template>
  <TableContainer :headers="headers">
    <TableRow v-for="data in tableData" :key="data.id">
      <TableCell></TableCell>
    </TableRow>
  </TableContainer>
</template>
