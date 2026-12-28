<script setup lang="ts">
import type { LucideIcon } from '@lucide/vue'

import { statusBadgeVariants, type StatusBadgeVariant } from '.'

interface Props {
  variant: StatusBadgeVariant
  icon: LucideIcon
  text: string
}

defineProps<Props>()
</script>

<template>
  <div :class="statusBadgeVariants({ variant })">
    <component :is="icon" class="h-4 w-4 shrink-0" />
    <span class="text-[14px] font-semibold">
      {{ text }}
    </span>
  </div>
</template>
