<script setup lang="ts" generic="T extends string">
import { useId } from 'vue'

import { Checkbox } from '@/shared/ui/checkbox'
import { Label } from '@/shared/ui/label'
import type { Option } from '../constants'

interface Props {
  legend: string
  options: Option<T>[]
}

const props = defineProps<Props>()
/** 沒有值代表「全部」，和 ServiceFilters 一致 */
const selected = defineModel<T[]>()

// 不同組可能有相同的值，id 要加上每個元件各自的前綴才不會重複
const id = useId()

const isSelected = (value: T) => selected.value?.includes(value) ?? false

function toggle(value: T) {
  // 從 options 篩選，順序才會固定，不受點擊順序影響
  const next = props.options
    .map((option) => option.value)
    .filter((item) => (item === value ? !isSelected(item) : isSelected(item)))

  selected.value = next.length > 0 ? next : undefined
}
</script>

<template>
  <fieldset class="min-w-0">
    <legend class="text-foreground mb-1 text-sm leading-none font-medium">{{ legend }}</legend>
    <div class="grid grid-cols-2 gap-x-4">
      <div v-for="option in options" :key="option.value" class="flex items-center gap-2">
        <Checkbox
          :id="`${id}-${option.value}`"
          :model-value="isSelected(option.value)"
          @update:model-value="toggle(option.value)"
        />
        <Label
          :for="`${id}-${option.value}`"
          class="text-foreground min-h-9 min-w-0 flex-1 py-1 leading-snug font-normal wrap-anywhere"
        >
          {{ option.label }}
        </Label>
      </div>
    </div>
  </fieldset>
</template>
