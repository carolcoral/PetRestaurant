<script setup>
defineProps({
  tags: { type: Array, default: () => [] },
})
</script>

<template>
  <div v-if="tags.length" class="subject-tags">
    <span
      v-for="tag in tags"
      :key="tag.key + '-' + tag.value"
      class="subject-tag"
      :class="tag.pending ? 'subject-tag-pending' : `subject-tag-${tag.key}`"
    >
      <span v-if="tag.label" class="subject-tag-label">{{ tag.label }}</span>{{ tag.value }}
    </span>
  </div>
</template>
