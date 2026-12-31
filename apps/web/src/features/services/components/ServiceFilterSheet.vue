<script setup lang="ts">
import { computed, useId } from 'vue'
import { serviceSortSchema, sortOrderSchema } from '@orbit/schema'
import type { Project } from '@orbit/schema'
import { SlidersHorizontal } from '@lucide/vue'

import { Button } from '@/shared/ui/button'
import { Label } from '@/shared/ui/label'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/shared/ui/sheet'
import {
  SERVICE_SORT_OPTIONS,
  SERVICE_STATUS_OPTIONS,
  SERVICE_TYPE_OPTIONS,
  SORT_ORDER_OPTIONS,
} from '../constants'
import type { ServiceFilters, ServiceSorting } from '../types'
import ServiceFilterCheckboxes from './ServiceFilterCheckboxes.vue'
import ServiceKeywordInput from './ServiceKeywordInput.vue'

interface Props {
  projects: Project[]
}

const props = defineProps<Props>()
const filters = defineModel<ServiceFilters>({ required: true })
const sorting = defineModel<ServiceSorting>('sorting', { required: true })

const id = useId()
const projectOptions = computed(() =>
  props.projects.map((project) => ({ value: project.id, label: project.name })),
)
const activeCount = computed(
  () =>
    [filters.value.status, filters.value.type, filters.value.project].filter(
      (values) => values !== undefined,
    ).length,
)
</script>

<template>
  <div role="search" class="flex items-end gap-2">
    <!-- 關鍵字最常用，留在面板外面 -->
    <ServiceKeywordInput
      class="min-w-0 flex-1"
      :model-value="filters.q"
      @update:model-value="filters = { ...filters, q: $event }"
    />
    <Sheet>
      <SheetTrigger as-child>
        <Button type="button" variant="outline">
          <SlidersHorizontal aria-hidden="true" />
          篩選與排序{{ activeCount > 0 ? `（${activeCount}）` : '' }}
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" class="max-h-[85dvh] rounded-t-xl" :show-close-button="false">
        <SheetHeader>
          <SheetTitle>篩選與排序</SheetTitle>
          <SheetDescription>變更後會立即更新列表</SheetDescription>
        </SheetHeader>
        <div class="grid gap-5 overflow-y-auto px-4 pb-1">
          <div class="grid grid-cols-2 gap-3">
            <div class="grid gap-2">
              <Label :for="`${id}-sort`">排序依據</Label>
              <NativeSelect
                :id="`${id}-sort`"
                class="w-full"
                :model-value="sorting.sort"
                @update:model-value="
                  sorting = { ...sorting, sort: serviceSortSchema.parse($event) }
                "
              >
                <NativeSelectOption
                  v-for="option in SERVICE_SORT_OPTIONS"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </NativeSelectOption>
              </NativeSelect>
            </div>
            <div class="grid gap-2">
              <Label :for="`${id}-order`">排序方向</Label>
              <NativeSelect
                :id="`${id}-order`"
                class="w-full"
                :model-value="sorting.order"
                @update:model-value="sorting = { ...sorting, order: sortOrderSchema.parse($event) }"
              >
                <NativeSelectOption
                  v-for="option in SORT_ORDER_OPTIONS"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </NativeSelectOption>
              </NativeSelect>
            </div>
          </div>
          <ServiceFilterCheckboxes
            legend="狀態"
            :options="SERVICE_STATUS_OPTIONS"
            :model-value="filters.status"
            @update:model-value="filters = { ...filters, status: $event }"
          />
          <ServiceFilterCheckboxes
            legend="類型"
            :options="SERVICE_TYPE_OPTIONS"
            :model-value="filters.type"
            @update:model-value="filters = { ...filters, type: $event }"
          />
          <ServiceFilterCheckboxes
            v-if="projectOptions.length > 0"
            legend="專案"
            :options="projectOptions"
            :model-value="filters.project"
            @update:model-value="filters = { ...filters, project: $event }"
          />
        </div>
        <SheetFooter>
          <SheetClose as-child>
            <Button type="button" size="lg">完成</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  </div>
</template>
