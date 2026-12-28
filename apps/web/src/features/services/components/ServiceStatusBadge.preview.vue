<script setup lang="ts">
import ServiceStatusBadge from './ServiceStatusBadge.vue';

</script>

<template>
  <div>
    <ServiceStatusBadge 
      status="up"
    />
    <ServiceStatusBadge 
      status="degraded"
    />
    <ServiceStatusBadge 
      status="down"
    />
  </div>
</template>