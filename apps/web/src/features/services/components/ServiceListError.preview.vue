<script setup lang="ts">
import { ref } from 'vue'

import ServiceListError from './ServiceListError.vue'

const retryCount = ref(0)
</script>

<template>
  <section class="grid gap-3">
    <h2 class="text-sm font-medium text-muted-foreground">載入失敗（元件只有這一種狀態）</h2>
    <ServiceListError @retry="retryCount += 1" />
    <p class="text-xs text-muted-foreground">已送出 retry 事件 {{ retryCount }} 次</p>
  </section>
</template>
