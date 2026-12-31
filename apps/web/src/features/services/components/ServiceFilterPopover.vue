<script setup lang="ts">
import { ChevronDown } from '@lucide/vue'

import { Button } from '@/shared/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover'

interface Props {
  label: string
  /** 沒有值代表沒有篩選，按鈕只顯示名稱 */
  selectedCount?: number
}

defineProps<Props>()
</script>

<template>
  <Popover>
    <PopoverTrigger as-child>
      <Button type="button" variant="outline">
        {{ label }}{{ selectedCount ? `（已選 ${selectedCount} 個）` : '' }}
        <ChevronDown aria-hidden="true" />
      </Button>
    </PopoverTrigger>
    <!-- 專案數量不固定，太多時在視窗內捲動，才不會超出畫面 -->
    <PopoverContent
      align="end"
      class="max-h-(--reka-popover-content-available-height) overflow-y-auto"
    >
      <slot />
    </PopoverContent>
  </Popover>
</template>
