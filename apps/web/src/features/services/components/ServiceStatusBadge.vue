<script setup lang="ts">
import { computed } from 'vue'
import { 
  CircleX, 
  Clock, 
  CircleCheck
} from '@lucide/vue'
import StatusBadge, {
  type StatusBadgeProps
} from '@/shared/ui/status-badge/StatusBadge.vue'

interface Props {
  status: 'down' | 'degraded' | 'up'
}

const { status } = defineProps<Props>()
const info = computed(() => {
  let variant = 'success'
  let icon = CircleCheck
  let text = '正常'

  if (status === 'degraded') {
    variant = 'warning'
    icon = Clock
    text = '變慢'
  }

  if (status === 'down') {
    variant = 'danger'
    icon = CircleX
    text = '失敗'
  }

  return {
    variant,
    icon,
    text
  } as StatusBadgeProps
})
</script>

<template>
  <StatusBadge 
    :variant="info.variant"
    :icon="info.icon"
    :text="info.text"/>
</template>