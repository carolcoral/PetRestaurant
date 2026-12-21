<script setup>
import { computed, ref } from 'vue'
import { displayImages } from '../utils/eventMedia.js'
import { getDataFreshness } from '../utils/dataFreshness.js'

const props = defineProps({
  events: { type: Array, default: () => [] },
  updatedAt: { type: String, default: '' },
})
const freshness = computed(() => getDataFreshness(props.updatedAt))

const sorted = computed(() =>
  [...props.events].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
)
const latest = computed(() => sorted.value[0] || null)
const latestImage = computed(() => (latest.value ? displayImages(latest.value)[0] : null))
const imageFailed = ref(false)

const imageUrl = computed(() => latestImage.value?.url || '')
const imageAlt = computed(() => latestImage.value?.alt || '最新事件配图')
const imageCaption = computed(() => latestImage.value?.caption || '')
const imageSourceUrl = computed(() => latestImage.value?.sourceUrl || '')
</script>

<template>
  <section id="events" class="home-events">
    <div class="wrap">
      <div class="home-events-head">
        <div>
          <span class="eyebrow">EVENT WATCH</span>
          <h2>已收录 {{ events.length }} 起公开事件</h2>
          <p class="section-sub">查看完整事件汇总与逐条追踪。</p>
          <span class="freshness-badge" :class="`freshness-${freshness.level}`">
            <i class="freshness-dot" aria-hidden="true"></i>采集状态：{{ freshness.label }}（数据更新于 {{ updatedAt || '未知' }}）
          </span>
        </div>
        <a class="btn btn-primary" href="#/events">查看更多事件 →</a>
      </div>

      <div v-if="latest" class="event-showcase">
        <a class="showcase-feature" :href="`#/events/${latest.id}`">
          <div class="showcase-image">
            <img
              v-if="imageUrl && !imageFailed"
              :src="imageUrl"
              :alt="imageAlt"
              loading="lazy"
              @error="imageFailed = true"
            />
            <div v-else class="showcase-image-fallback">示意图（非事件现场照片）</div>
            <span v-if="latestImage?.placeholder" class="showcase-image-tag">示意图</span>
          </div>
          <div class="showcase-feature-body">
            <span class="showcase-label">最新事件</span>
            <h3>{{ latest.title }}</h3>
            <p v-if="imageCaption" class="showcase-caption">{{ imageCaption }}</p>
            <span class="showcase-more">查看事件经过 →</span>
          </div>
        </a>

        <div class="showcase-list">
          <span class="showcase-label">事件追踪</span>
          <a
            v-for="event in sorted"
            :key="event.id"
            class="showcase-list-item"
            :href="`#/events/${event.id}`"
          >
            <span class="showcase-list-date">{{ event.date }}</span>
            <span class="showcase-list-title">{{ event.title }}</span>
          </a>
        </div>
      </div>
    </div>
  </section>
</template>
