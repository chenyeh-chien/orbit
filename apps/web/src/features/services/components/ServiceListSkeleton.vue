<script setup lang="ts">
import { Skeleton } from '@/shared/ui/skeleton'

const PLACEHOLDER_COUNT = 8
</script>

<template>
  <div role="status">
    <span class="sr-only">服務列表載入中</span>
    <div class="grid gap-3" aria-hidden="true">
      <!-- 手機是卡片的高度，桌面是表格列的高度，載入完成時版面不會跳動太多 -->
      <Skeleton v-for="index in PLACEHOLDER_COUNT" :key="index" class="h-28 md:h-9" />
    </div>
  </div>
</template>
