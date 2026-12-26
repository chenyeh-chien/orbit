<script setup lang="ts">
import { RouterView } from 'vue-router'

import ThemeToggle from '@/shared/theme/ThemeToggle.vue'
</script>

<template>
  <header class="flex justify-end p-2">
    <ThemeToggle />
  </header>
  <RouterView />
</template>
