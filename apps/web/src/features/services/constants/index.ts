import type { Component } from 'vue'
import type { ServiceSort, ServiceStatus, ServiceType, SortOrder } from '@orbit/schema'
import { CircleCheck, CircleX, TriangleAlert } from '@lucide/vue'

import type { BadgeVariant } from '@/shared/ui/badge'

interface Option<T extends string> {
  value: T
  label: string
}

export const SERVICE_STATUS_LABELS: Record<ServiceStatus, string> = {
  down: '失敗',
  degraded: '變慢',
  up: '正常',
}

export const SERVICE_STATUS_VARIANTS = {
  down: 'danger',
  degraded: 'warning',
  up: 'success',
} satisfies Record<ServiceStatus, BadgeVariant>

export const SERVICE_STATUS_ICONS = {
  down: CircleX,
  degraded: TriangleAlert,
  up: CircleCheck,
} satisfies Record<ServiceStatus, Component>

// 需要處理的排在前面
export const SERVICE_STATUS_OPTIONS: Option<ServiceStatus>[] = [
  { value: 'down', label: SERVICE_STATUS_LABELS.down },
  { value: 'degraded', label: SERVICE_STATUS_LABELS.degraded },
  { value: 'up', label: SERVICE_STATUS_LABELS.up },
]

export const SERVICE_TYPE_OPTIONS: Option<ServiceType>[] = [
  { value: 'web', label: '前端網頁' },
  { value: 'api', label: 'API' },
  { value: 'pwa', label: 'PWA' },
]

export const SERVICE_SORT_LABELS: Record<ServiceSort, string> = {
  status: '狀態',
  responseTime: '最近回應時間',
  uptime: '30 天可用率',
}

export const SERVICE_SORT_OPTIONS: Option<ServiceSort>[] = [
  { value: 'status', label: SERVICE_SORT_LABELS.status },
  { value: 'responseTime', label: SERVICE_SORT_LABELS.responseTime },
  { value: 'uptime', label: SERVICE_SORT_LABELS.uptime },
]

export const SORT_ORDER_OPTIONS: Option<SortOrder>[] = [
  { value: 'asc', label: '升冪' },
  { value: 'desc', label: '降冪' },
]
