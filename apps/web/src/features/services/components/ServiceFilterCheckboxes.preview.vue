<script setup lang="ts">
import { ref } from 'vue'
import ServiceFilterCheckboxes, {
  type ServiceFilterCheckboxInfo,
} from './ServiceFilterCheckboxes.vue'

const title = '狀態'
const infos = ref<ServiceFilterCheckboxInfo[]>([
  {
    name: 'fail',
    label: '失敗',
    isChecked: true,
  },
  {
    name: 'slower',
    label: '變慢',
    isChecked: false,
  },
  {
    name: 'normal',
    label: '正常',
    isChecked: false,
  },
])
</script>

<script setup lang="ts"></script>

<template>
  <div>
    <ServiceFilterCheckboxes v-model:infos="infos" :title="title" />
  </div>
</template>
