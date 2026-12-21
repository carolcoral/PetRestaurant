<script setup>
import { computed } from 'vue'
import { douyinAuthorLabel, douyinPublishedLabel } from '../utils/douyinSource.js'

const props = defineProps({
  source: { type: Object, required: true },
  subject: { type: Object, default: () => ({}) },
})

const author = computed(() => douyinAuthorLabel(props.source))
const published = computed(() => douyinPublishedLabel(props.source))
const restaurant = computed(() => props.subject?.restaurant?.trim() || '待公开信息确认')
const region = computed(() => props.subject?.region?.trim() || '待公开信息确认')
const hasVideo = computed(() => !!props.source?.videoUrl)
</script>

<template>
  <section class="douyin-source-card" aria-label="抖音来源信息">
    <div class="douyin-source-head">
      <span class="douyin-source-icon" aria-hidden="true">♪</span>
      <h2>抖音来源信息</h2>
      <span class="douyin-source-tag">视频曝光 · 精确溯源</span>
    </div>
    <dl class="douyin-source-grid">
      <div class="douyin-source-item">
        <dt>发布视频链接</dt>
        <dd>
          <a v-if="hasVideo" :href="source.videoUrl" target="_blank" rel="noopener noreferrer">
            {{ source.videoUrl }} <span aria-hidden="true">↗</span>
          </a>
          <span v-else class="douyin-pending">待公开信息确认</span>
        </dd>
      </div>
      <div class="douyin-source-item">
        <dt>发布人昵称</dt>
        <dd :class="{ 'douyin-pending': author === '待公开信息确认' }">{{ author }}</dd>
      </div>
      <div class="douyin-source-item">
        <dt>发布时间</dt>
        <dd :class="{ 'douyin-pending': published === '待公开信息确认' }">{{ published }}</dd>
      </div>
      <div class="douyin-source-item">
        <dt>涉事餐厅</dt>
        <dd :class="{ 'douyin-pending': restaurant === '待公开信息确认' }">{{ restaurant }}</dd>
      </div>
      <div class="douyin-source-item">
        <dt>所在地区</dt>
        <dd :class="{ 'douyin-pending': region === '待公开信息确认' }">{{ region }}</dd>
      </div>
    </dl>
    <p v-if="source.note" class="douyin-source-note">{{ source.note }}</p>
  </section>
</template>
