<script setup lang="ts">
import { clsx } from 'cn';
import type { LucideIcon } from '@lucide/vue';
import type { StatusBadgeVariant } from './index'

export interface StatusBadgeProps {
  variant: StatusBadgeVariant;
  icon: LucideIcon;
  text: string;
}

defineProps<StatusBadgeProps>()
</script>

<template>
  <div 
    :class="clsx(
      `text-${variant} flex gap-1.5 items-center`
    )">
    <component
      class="w-4 h-4"
      :is="icon"
    />
    <span class="text-[14px] font-semibold">
      {{ text }}
    </span>
</div>
</template>