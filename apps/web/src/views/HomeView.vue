<script setup lang="ts">
import { healthResponseSchema } from '@orbit/schema'

// 骨架階段的接線檢查：確認前端能在執行期 import @orbit/schema。接上真正的 API 後移除。
healthResponseSchema.parse({ ok: true })
</script>

<template>
  <main class="mx-auto max-w-3xl p-8">
    <h1 class="text-3xl font-bold">Orbit</h1>
  </main>
</template>
