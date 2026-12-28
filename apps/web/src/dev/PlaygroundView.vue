<script setup lang="ts">
import { computed, defineAsyncComponent, onErrorCaptured, ref, useId, watch } from 'vue'
import type { Component } from 'vue'
import { RouterLink, useRoute } from 'vue-router'

import ThemeToggle from '@/shared/theme/ThemeToggle.vue'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'

interface PreviewFile {
  path: string
  name: string
  folder: string
}

const WIDTH_OPTIONS = [
  { label: '375px', containerClass: 'w-[375px]' },
  { label: '768px', containerClass: 'w-[768px]' },
  { label: '100%', containerClass: 'w-full' },
]

const previewLoaders = import.meta.glob<Component>('/src/**/*.preview.vue', { import: 'default' })
const previewFiles = Object.keys(previewLoaders).map(toPreviewFile)

const route = useRoute()

const searchId = useId()
const keyword = ref('')
const containerClass = ref('w-full')
const errorMessage = ref<string>()

const visibleFiles = computed(() => {
  const text = keyword.value.trim().toLowerCase()
  return previewFiles.filter((file) => file.name.toLowerCase().includes(text))
})
const selectedPath = computed(() => (typeof route.query.c === 'string' ? route.query.c : ''))
const selectedPreview = computed(() => {
  const loader = previewLoaders[selectedPath.value]
  return loader ? defineAsyncComponent(loader) : undefined
})

function toPreviewFile(path: string): PreviewFile {
  const slashIndex = path.lastIndexOf('/')
  return {
    path,
    name: path.slice(slashIndex + 1).replace('.preview.vue', ''),
    folder: path.slice('/src/'.length, slashIndex),
  }
}

function reloadPage() {
  window.location.reload()
}

watch(selectedPath, () => {
  errorMessage.value = undefined
})

// 檔案載入失敗和預覽執行時的錯誤都會傳到這裡，不必分開處理
onErrorCaptured((error) => {
  console.error('預覽無法顯示', error)
  errorMessage.value = error.message
  return false
})
</script>

<template>
  <div class="flex min-h-dvh flex-col md:flex-row">
    <aside class="flex flex-col gap-4 border-b p-4 md:w-72 md:shrink-0 md:border-r md:border-b-0">
      <div class="flex items-center justify-between">
        <h1 class="font-semibold">元件預覽</h1>
        <ThemeToggle />
      </div>
      <div class="grid gap-2">
        <Label :for="searchId">搜尋元件名稱</Label>
        <Input :id="searchId" v-model="keyword" type="search" />
      </div>
      <nav v-if="visibleFiles.length > 0" aria-label="元件清單">
        <ul class="grid gap-1">
          <li v-for="file in visibleFiles" :key="file.path">
            <!-- 只差 query 的連結都會被 RouterLink 視為目前頁面，所以自己標示選中的項目 -->
            <RouterLink
              :to="{ query: { ...route.query, c: file.path } }"
              :aria-current-value="file.path === selectedPath ? 'page' : 'false'"
              class="block rounded-md px-3 py-2 break-words hover:bg-muted focus-visible:outline-2 focus-visible:outline-foreground aria-[current=page]:bg-muted"
            >
              <span class="block text-sm font-medium">{{ file.name }}</span>
              <span class="block text-xs text-muted-foreground">{{ file.folder }}</span>
            </RouterLink>
          </li>
        </ul>
      </nav>
      <p v-else-if="previewFiles.length > 0" role="status" class="text-sm text-muted-foreground">
        沒有符合的元件
      </p>
    </aside>

    <main class="flex min-w-0 flex-1 flex-col gap-4 p-4">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div role="group" aria-label="預覽寬度" class="flex gap-1">
          <Button
            v-for="option in WIDTH_OPTIONS"
            :key="option.label"
            type="button"
            size="sm"
            :variant="option.containerClass === containerClass ? 'default' : 'outline'"
            :aria-pressed="option.containerClass === containerClass"
            @click="containerClass = option.containerClass"
          >
            {{ option.label }}
          </Button>
        </div>
        <p class="text-xs text-muted-foreground">
          只改變容器寬度，不會觸發 md: 等 viewport 斷點；要測斷點請調整瀏覽器視窗
        </p>
      </div>

      <div v-if="previewFiles.length === 0" role="status">
        <p class="font-medium">還沒有任何預覽檔</p>
        <p class="text-sm text-muted-foreground">在元件旁新增 XXX.preview.vue 就會自動出現</p>
      </div>
      <p v-else-if="!selectedPath" role="status" class="text-muted-foreground">
        從清單選擇要預覽的元件
      </p>
      <div v-else-if="!selectedPreview" role="alert">
        <p class="font-medium">找不到這個預覽檔</p>
        <p class="text-sm break-all text-muted-foreground">{{ selectedPath }}</p>
      </div>
      <div
        v-else-if="errorMessage !== undefined"
        role="alert"
        class="grid justify-items-start gap-2"
      >
        <p class="font-medium">預覽無法顯示</p>
        <p class="text-sm break-all text-muted-foreground">{{ errorMessage }}</p>
        <Button type="button" variant="outline" @click="reloadPage">重新載入</Button>
      </div>
      <div v-else class="overflow-x-auto">
        <div
          data-testid="preview-container"
          class="border border-dashed p-4"
          :class="containerClass"
        >
          <component :is="selectedPreview" :key="selectedPath" />
        </div>
      </div>
    </main>
  </div>
</template>
