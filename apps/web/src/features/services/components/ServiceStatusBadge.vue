<script setup lang="ts">
import type { ServiceStatus } from '@orbit/schema'
import { CircleCheck, CircleX, Clock, type LucideIcon } from '@lucide/vue'

import { StatusBadge, type StatusBadgeVariant } from '@/shared/ui/status-badge'
import { SERVICE_STATUS_LABELS } from '../constants'

interface Props {
  status: ServiceStatus
}

interface StatusAppearance {
  variant: StatusBadgeVariant
  icon: LucideIcon
}

defineProps<Props>()

// 用 Record 讓新增狀態卻漏寫外觀時無法通過型別檢查，不會默默顯示成「正常」
const STATUS_APPEARANCES: Record<ServiceStatus, StatusAppearance> = {
  down: { variant: 'danger', icon: CircleX },
  degraded: { variant: 'warning', icon: Clock },
  up: { variant: 'success', icon: CircleCheck },
}
</script>

<template>
  <StatusBadge
    :variant="STATUS_APPEARANCES[status].variant"
    :icon="STATUS_APPEARANCES[status].icon"
    :text="SERVICE_STATUS_LABELS[status]"
  />
</template>
