<script setup lang="ts">
import { SearchX } from '@lucide/vue'
</script>

<template>
  <div role="status" class="grid justify-items-center gap-2 px-4 py-16 text-center">
    <SearchX class="size-8 text-muted-foreground" aria-hidden="true" />
    <p class="font-medium">沒有符合條件的服務</p>
    <p class="text-sm text-muted-foreground">試著減少篩選條件，或換一個關鍵字</p>
  </div>
</template>
