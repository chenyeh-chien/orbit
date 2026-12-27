<script setup lang="ts">
import type { ServiceStatus } from '@orbit/schema'

import { Badge } from '@/shared/ui/badge'
import { SERVICE_STATUS_ICONS, SERVICE_STATUS_LABELS, SERVICE_STATUS_VARIANTS } from '../constants'

interface Props {
  status: ServiceStatus
}

defineProps<Props>()
</script>

<template>
  <Badge :variant="SERVICE_STATUS_VARIANTS[status]">
    <component :is="SERVICE_STATUS_ICONS[status]" data-icon="inline-start" aria-hidden="true" />
    {{ SERVICE_STATUS_LABELS[status] }}
  </Badge>
</template>
