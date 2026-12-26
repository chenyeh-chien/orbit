<script setup lang="ts">
import { CircleX } from '@lucide/vue'

import { Button } from '@/shared/ui/button'

interface Emits {
  retry: []
}

const emit = defineEmits<Emits>()
</script>

<template>
  <div role="alert" class="grid justify-items-center gap-3 px-4 py-16 text-center">
    <CircleX class="size-8 text-red-700 dark:text-red-300" aria-hidden="true" />
    <p class="font-medium">無法載入服務列表</p>
    <Button type="button" variant="outline" @click="emit('retry')">重試</Button>
  </div>
</template>
