<script setup lang="ts">
import { computed } from 'vue'
import type { ServiceStatus, ServiceSummaryResponse } from '@orbit/schema'
import { CircleCheck } from '@lucide/vue'

import { SERVICE_STATUS_OPTIONS } from '../constants'
import ServiceStatusBadge from './ServiceStatusBadge.vue'

interface Props {
  summary: Pick<ServiceSummaryResponse, ServiceStatus>
}

const props = defineProps<Props>()

const total = computed(() => props.summary.up + props.summary.degraded + props.summary.down)
const isAllUp = computed(() => total.value > 0 && props.summary.up === total.value)
</script>

<template>
  <section aria-label="服務狀態摘要" class="rounded-xl border bg-card p-4 text-card-foreground">
    <p v-if="total === 0">目前沒有服務</p>
    <p v-else-if="isAllUp" class="flex items-center gap-2 font-medium">
      <CircleCheck class="size-5 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
      所有服務正常
      <span class="font-normal text-muted-foreground"
        >共 {{ total.toLocaleString('zh-TW') }} 個</span
      >
    </p>
    <ul v-else class="flex flex-wrap gap-x-6 gap-y-3">
      <li
        v-for="option in SERVICE_STATUS_OPTIONS"
        :key="option.value"
        class="flex items-center gap-2"
      >
        <ServiceStatusBadge :status="option.value" />
        <span class="text-lg font-semibold tabular-nums">
          {{ summary[option.value].toLocaleString('zh-TW') }}
        </span>
      </li>
    </ul>
  </section>
</template>
