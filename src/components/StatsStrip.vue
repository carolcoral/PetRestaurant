<script setup>
defineProps({ stats: { type: Array, required: true } })
</script>

<template>
  <div class="stats-strip">
    <div class="wrap stats-inner">
      <div v-for="item in stats" :key="item.label" class="stat">
        <strong>{{ item.value }}</strong>
        <span>{{ item.label }}</span>
      </div>
    </div>
  </div>
</template>
