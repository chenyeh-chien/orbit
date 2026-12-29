<script setup lang="ts">
import { ref } from 'vue'
import ServiceTable, { type TableData, type TableSorting } from './ServiceTable.vue'

const SERVICES: TableData[] = [
  {
    id: '1',
    serviceName: 'Short Link Webhook',
    projectName: 'Short Link',
    status: 'down',
    responseTime: 212,
    upTime: 99.12,
  },
  {
    id: '2',
    serviceName: 'Ledger 匯出API',
    projectName: 'Ledger',
    status: 'degraded',
    responseTime: null,
    upTime: 98.41,
  },
]
const sorting = ref<TableSorting[]>([
  {
    column: 'status',
    sort: 'asc',
  },
])

const setSorting = (changedSorting: TableSorting[]) => {
  sorting.value = changedSorting
}
</script>

<template>
  <ServiceTable :services="SERVICES" :sorting="sorting" @change-sorting="setSorting" />
</template>
