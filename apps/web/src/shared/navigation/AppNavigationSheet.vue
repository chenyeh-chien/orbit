<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Menu, X } from '@lucide/vue'

import { Button } from '@/shared/ui/button'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/shared/ui/sheet'
import AppNavigation from './AppNavigation.vue'

const router = useRouter()

const isOpen = ref(false)

// 換頁時這個元件不會卸載，要自己關閉。用 afterEach 而不是監聽點擊，瀏覽器的上一頁才會一併處理
const removeAfterEach = router.afterEach(() => {
  isOpen.value = false
})

onUnmounted(removeAfterEach)
</script>

<template>
  <Sheet v-model:open="isOpen">
    <SheetTrigger as-child>
      <Button type="button" variant="ghost" size="icon-lg" aria-label="開啟選單">
        <Menu aria-hidden="true" />
      </Button>
    </SheetTrigger>
    <SheetContent
      side="right"
      class="bg-sidebar text-sidebar-foreground"
      :show-close-button="false"
    >
      <SheetHeader>
        <SheetTitle>選單</SheetTitle>
        <SheetDescription class="sr-only">選擇要前往的頁面</SheetDescription>
      </SheetHeader>
      <AppNavigation class="px-3" />
      <!-- 放在選單後面，打開時才會先 focus 第一個連結 -->
      <SheetClose as-child>
        <Button
          type="button"
          variant="ghost"
          size="icon-lg"
          class="absolute top-2 right-2"
          aria-label="關閉選單"
        >
          <X aria-hidden="true" />
        </Button>
      </SheetClose>
    </SheetContent>
  </Sheet>
</template>
