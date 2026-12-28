<script setup lang="ts">
import { ref } from 'vue'

import ServiceKeywordInput from './ServiceKeywordInput.vue'

interface Example {
  title: string
  keyword: string | undefined
}

const examples = ref<Example[]>([
  { title: '沒有關鍵字', keyword: undefined },
  { title: '有關鍵字', keyword: '示範服務' },
  { title: '超長文字', keyword: '名稱很長的示範服務'.repeat(12) },
])
</script>

<template>
  <div class="grid gap-8">
    <section v-for="example in examples" :key="example.title" class="grid gap-3">
      <h2 class="text-sm font-medium text-muted-foreground">{{ example.title }}</h2>
      <ServiceKeywordInput v-model="example.keyword" />
      <p class="text-xs break-all text-muted-foreground">
        目前的值：{{ example.keyword ?? 'undefined' }}
      </p>
    </section>
  </div>
</template>
