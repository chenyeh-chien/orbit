<script setup lang="ts">
import { 
  CircleX, 
  Clock, 
  CircleCheck 
} from '@lucide/vue'
import StatusBadge from './StatusBadge.vue';
</script>

<template>
  <div>
    <StatusBadge 
      :variant="'danger'"
      :icon="CircleX"
      :text="'失敗'"
    />
    <StatusBadge 
      :variant="'warning'"
      :icon="Clock"
      :text="'變慢'"
    />
    <StatusBadge 
      :variant="'success'"
      :icon="CircleCheck"
      :text="'正常'"
    />
  </div>
</template>