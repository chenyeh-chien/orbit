<script setup lang="ts">
import { useId } from 'vue'

import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'

const keyword = defineModel<string | undefined>({ required: true })

const inputId = useId()
</script>

<template>
  <div class="grid gap-2">
    <Label :for="inputId">搜尋服務或專案</Label>
    <Input
      :id="inputId"
      type="search"
      :model-value="keyword ?? ''"
      @update:model-value="keyword = String($event) || undefined"
    />
  </div>
</template>
