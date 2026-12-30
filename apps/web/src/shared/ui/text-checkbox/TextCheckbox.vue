<script setup lang="ts">
import { clsx } from 'cn'
import { Checkbox } from '../checkbox'
import { Label } from '../label'

interface Props {
  name: string
  label: string
}

defineProps<Props>()
const isChecked = defineModel<boolean>('isChecked', { required: true })
</script>

<script setup lang="ts"></script>

<template>
  <div class="flex gap-2 items-center">
    <Checkbox
      v-model="isChecked"
      :class="
        clsx(
          'border-input checked:bg-primary checked:text-primary-foreground',
          'focus:ring-ring/50',
        )
      "
      :id="name"
    />
    <Label class="text-sm leading-snug font-normal text-foreground" :for="name">
      {{ label }}
    </Label>
  </div>
</template>
