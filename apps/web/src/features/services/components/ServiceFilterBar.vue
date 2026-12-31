<script setup lang="ts">
import { computed } from 'vue'
import type { Project } from '@orbit/schema'
import { ChevronDown } from '@lucide/vue'

import { Button } from '@/shared/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover'
import { SERVICE_STATUS_OPTIONS, SERVICE_TYPE_OPTIONS } from '../constants'
import type { ServiceFilters } from '../types'
import ServiceFilterCheckboxes from './ServiceFilterCheckboxes.vue'
import ServiceKeywordInput from './ServiceKeywordInput.vue'

interface Props {
  projects: Project[]
}

const props = defineProps<Props>()
const filters = defineModel<ServiceFilters>({ required: true })

const projectOptions = computed(() =>
  props.projects.map((project) => ({ value: project.id, label: project.name })),
)

function getButtonText(name: string, selected: string[] | undefined) {
  return selected ? `${name}（已選 ${selected.length} 個）` : name
}
</script>

<template>
  <!-- 靠下對齊，按鈕才會對到輸入框，而不是輸入框上方的標籤 -->
  <div role="search" class="flex items-end gap-2">
    <ServiceKeywordInput
      class="min-w-0 flex-1"
      :model-value="filters.q"
      @update:model-value="filters = { ...filters, q: $event }"
    />
    <Popover>
      <PopoverTrigger as-child>
        <Button type="button" variant="outline">
          {{ getButtonText('狀態', filters.status) }}
          <ChevronDown aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end">
        <ServiceFilterCheckboxes
          legend="狀態"
          :options="SERVICE_STATUS_OPTIONS"
          :model-value="filters.status"
          @update:model-value="filters = { ...filters, status: $event }"
        />
      </PopoverContent>
    </Popover>
    <Popover>
      <PopoverTrigger as-child>
        <Button type="button" variant="outline">
          {{ getButtonText('類型', filters.type) }}
          <ChevronDown aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end">
        <ServiceFilterCheckboxes
          legend="類型"
          :options="SERVICE_TYPE_OPTIONS"
          :model-value="filters.type"
          @update:model-value="filters = { ...filters, type: $event }"
        />
      </PopoverContent>
    </Popover>
    <Popover v-if="projectOptions.length > 0">
      <PopoverTrigger as-child>
        <Button type="button" variant="outline">
          {{ getButtonText('專案', filters.project) }}
          <ChevronDown aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <!-- 專案數量不固定，太多時在視窗內捲動，才不會超出畫面 -->
      <PopoverContent
        align="end"
        class="max-h-(--reka-popover-content-available-height) overflow-y-auto"
      >
        <ServiceFilterCheckboxes
          legend="專案"
          :options="projectOptions"
          :model-value="filters.project"
          @update:model-value="filters = { ...filters, project: $event }"
        />
      </PopoverContent>
    </Popover>
  </div>
</template>
