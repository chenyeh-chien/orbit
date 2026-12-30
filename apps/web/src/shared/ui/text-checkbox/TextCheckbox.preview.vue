<script setup lang="ts">
import TextCheckbox from './TextCheckbox.vue'
</script>

<script setup lang="ts"></script>

<template>
  <div class="grid grid-cols-2 gap-x-2">
    <TextCheckbox name="fail" label="失敗" />
    <TextCheckbox name="slower" label="變慢" />
    <TextCheckbox name="normal" label="正常" />
  </div>
</template>
