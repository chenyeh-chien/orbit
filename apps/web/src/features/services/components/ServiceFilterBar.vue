<script setup lang="ts">
import { computed } from 'vue'
import type { Project } from '@orbit/schema'

import { SERVICE_STATUS_OPTIONS, SERVICE_TYPE_OPTIONS } from '../constants'
import type { ServiceFilters } from '../types'
import ServiceFilterCheckboxes from './ServiceFilterCheckboxes.vue'
import ServiceFilterPopover from './ServiceFilterPopover.vue'
import ServiceKeywordInput from './ServiceKeywordInput.vue'

interface Props {
  projects: Project[]
}

const props = defineProps<Props>()
const filters = defineModel<ServiceFilters>({ required: true })

const projectOptions = computed(() =>
  props.projects.map((project) => ({ value: project.id, label: project.name })),
)
</script>

<template>
  <!-- 靠下對齊，按鈕才會對到輸入框，而不是輸入框上方的標籤 -->
  <div role="search" class="flex items-end gap-2">
    <ServiceKeywordInput
      class="min-w-0 flex-1"
      :model-value="filters.q"
      @update:model-value="filters = { ...filters, q: $event }"
    />
    <ServiceFilterPopover label="狀態" :selected-count="filters.status?.length">
      <ServiceFilterCheckboxes
        legend="狀態"
        :options="SERVICE_STATUS_OPTIONS"
        :model-value="filters.status"
        @update:model-value="filters = { ...filters, status: $event }"
      />
    </ServiceFilterPopover>
    <ServiceFilterPopover label="類型" :selected-count="filters.type?.length">
      <ServiceFilterCheckboxes
        legend="類型"
        :options="SERVICE_TYPE_OPTIONS"
        :model-value="filters.type"
        @update:model-value="filters = { ...filters, type: $event }"
      />
    </ServiceFilterPopover>
    <ServiceFilterPopover
      v-if="projectOptions.length > 0"
      label="專案"
      :selected-count="filters.project?.length"
    >
      <ServiceFilterCheckboxes
        legend="專案"
        :options="projectOptions"
        :model-value="filters.project"
        @update:model-value="filters = { ...filters, project: $event }"
      />
    </ServiceFilterPopover>
  </div>
</template>
