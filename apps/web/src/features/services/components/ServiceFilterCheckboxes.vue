<script setup lang="ts">
import { TextCheckbox } from '@/shared/ui/text-checkbox'

export interface ServiceFilterCheckboxInfo {
  name: string
  label: string
  isChecked: boolean
}

interface Props {
  title: string
}

defineProps<Props>()
const infos = defineModel<ServiceFilterCheckboxInfo[]>('infos', { required: true })
</script>

<script setup lang="ts"></script>

<template>
  <div class="flex flex-col gap-1">
    <span class="text-sm font-medium leading-4 text-foreground">{{ title }}</span>
    <div class="grid grid-cols-2 gap-x-2">
      <TextCheckbox
        v-model:isChecked="info.isChecked"
        v-for="info in infos"
        :key="info.name"
        :name="info.name"
        :label="info.label"
      />
    </div>
  </div>
</template>
