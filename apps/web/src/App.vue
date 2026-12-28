<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router'

import ThemeToggle from '@/shared/theme/ThemeToggle.vue'

const route = useRoute()
</script>

<template>
  <header v-if="!route.meta.hideHeader" class="flex justify-end p-2">
    <ThemeToggle />
  </header>
  <RouterView />
</template>
