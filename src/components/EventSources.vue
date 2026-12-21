<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  sources: { type: Array, default: () => [] },
  limit: { type: Number, default: 3 },
})

const expanded = ref(false)
const sourcesList = computed(() => props.sources || [])
const visibleSources = computed(() =>
  expanded.value ? sourcesList.value : sourcesList.value.slice(0, props.limit)
)
const restCount = computed(() => Math.max(0, sourcesList.value.length - props.limit))
const showMore = computed(() => restCount.value > 0)

// 来源数量变化时重置展开状态，避免残留
watch(() => props.sources, () => { expanded.value = false })
</script>

<template>
  <div v-if="sourcesList.length" class="event-sources">
    <div class="sources-head">
      <span class="sources-label">消息来源（{{ sourcesList.length }}）</span>
      <span class="sources-hint">点击标题可打开原文</span>
    </div>
    <ul class="sources-list">
      <li v-for="(item, i) in visibleSources" :key="`${item.name}-${i}`" class="sources-item">
        <a v-if="item.url" :href="item.url" target="_blank" rel="noopener noreferrer">
          {{ item.name }} <span aria-hidden="true">↗</span>
        </a>
        <span v-else>{{ item.name }}<span class="sources-no-link">（暂无公开链接）</span></span>
      </li>
    </ul>
    <button
      v-if="showMore"
      type="button"
      class="sources-more"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      {{ expanded ? '收起消息来源' : `显示全部 ${sourcesList.length} 个消息来源（还有 ${restCount} 个）` }}
      <span class="sources-more-icon" aria-hidden="true">{{ expanded ? '▲' : '▼' }}</span>
    </button>
  </div>
</template>
