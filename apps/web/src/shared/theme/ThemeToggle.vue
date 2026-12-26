<script setup lang="ts">
import { computed } from 'vue'
import { useDark, useToggle } from '@vueuse/core'
import { Moon, Sun } from '@lucide/vue'

import { Button } from '@/shared/ui/button'

// 沒有選過時跟隨系統設定。key 要和 index.html 的初始化腳本一致
const isDark = useDark({ storageKey: 'orbit-theme' })
const toggleDark = useToggle(isDark)
const label = computed(() => (isDark.value ? '切換為亮色模式' : '切換為暗色模式'))
</script>

<template>
  <Button
    type="button"
    variant="ghost"
    size="icon-lg"
    :aria-label="label"
    :title="label"
    @click="toggleDark()"
  >
    <Sun v-if="isDark" aria-hidden="true" />
    <Moon v-else aria-hidden="true" />
  </Button>
</template>
