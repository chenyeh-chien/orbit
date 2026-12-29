<script setup lang="ts">
import { ChevronsUpDown } from '@lucide/vue'
import { Table, TableBody, TableHeader, TableHead } from '@/shared/ui/table'

interface Props {
  headers: string[]
}

defineProps<Props>()
</script>

<template>
  <Table>
    <TableHeader class="text-[13px] font-normal">
      <TableHead class="text-muted-foreground" v-for="header in headers" :key="header">
        <div class="flex items-center gap-1">
          <span> {{ header }}</span>
          <ChevronsUpDown class="w-3.75" />
        </div>
      </TableHead>
    </TableHeader>
    <TableBody> <slot /></TableBody>
  </Table>
</template>
