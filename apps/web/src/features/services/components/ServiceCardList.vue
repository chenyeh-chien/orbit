<script setup lang="ts">
import type { ServiceListItem } from '@orbit/schema'
import { RouterLink } from 'vue-router'

import { Card, CardContent, CardHeader } from '@/shared/ui/card'
import { formatResponseTime, formatUptime } from '../utils/format'
import ServiceStatusBadge from './ServiceStatusBadge.vue'

interface Props {
  services: ServiceListItem[]
}

defineProps<Props>()
</script>

<template>
  <ul aria-label="服務列表" class="grid gap-3">
    <li v-for="service in services" :key="service.id">
      <RouterLink
        :to="`/services/${service.id}`"
        class="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
        <Card size="sm">
          <CardHeader class="flex items-start justify-between gap-3">
            <span class="min-w-0 text-base font-medium break-words">{{ service.name }}</span>
            <ServiceStatusBadge :status="service.status" />
          </CardHeader>
          <CardContent>
            <dl class="grid grid-cols-2 gap-3">
              <div>
                <dt class="text-muted-foreground">最近回應時間</dt>
                <dd class="tabular-nums">{{ formatResponseTime(service.responseTimeMs) }}</dd>
              </div>
              <div>
                <dt class="text-muted-foreground">30 天可用率</dt>
                <dd class="tabular-nums">{{ formatUptime(service.uptime30d) }}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </RouterLink>
    </li>
  </ul>
</template>
