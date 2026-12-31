<script setup lang="ts">
import { ref } from 'vue'

import { SERVICE_STATUS_OPTIONS } from '../constants'
import type { ServiceFilters } from '../types'
import ServiceFilterCheckboxes from './ServiceFilterCheckboxes.vue'

const PROJECT_OPTIONS = [
  // 值刻意和狀態的 down 相同，確認兩組不會互相影響
  { value: 'down', label: 'Ledger' },
  { value: 'photo-drop', label: 'Photo Drop' },
  { value: 'long-name', label: '名稱很長的專案，會換行但不會蓋到隔壁' },
  { value: 'long-word', label: 'ProjectWithAVeryLongUnbrokenName' },
]

const status = ref<ServiceFilters['status']>(['down'])
const project = ref<ServiceFilters['project']>()
</script>

<template>
  <div class="grid max-w-67 gap-5">
    <ServiceFilterCheckboxes v-model="status" legend="狀態" :options="SERVICE_STATUS_OPTIONS" />
    <ServiceFilterCheckboxes v-model="project" legend="專案" :options="PROJECT_OPTIONS" />
    <p class="text-muted-foreground text-sm">
      狀態：{{ status ?? '全部' }}，專案：{{ project ?? '全部' }}
    </p>
  </div>
</template>
