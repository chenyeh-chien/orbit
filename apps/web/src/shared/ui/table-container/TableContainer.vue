<script setup lang="ts">
import { Table, TableHeader, TableBody } from '@/shared/ui/table'
</script>

<template>
  <Table>
    <TableHeader class="text-[13px] font-normal"><slot name="header" /> </TableHeader>
    <TableBody> <slot name="body" /></TableBody>
  </Table>
</template>
