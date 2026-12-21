<script setup>
import FlowNotice from './FlowNotice.vue'
const props = defineProps({
  events: { type: Array, required: true },
  updatedAt: { type: String, default: '' },
})

const followUpLabels = {
  restaurantResponse: '场所处理情况',
  penalty: '相关处理信息',
  ownerHandling: '当事方后续回应',
}
const pendingText = '待公开信息确认'

// 将事件经过与后续追踪项合并为一条时光流，按时间顺序呈现
function flowNodes(event) {
  const eventNodes = (event.timeline || []).map(step => ({
    date: step.date,
    title: step.title,
    detail: step.detail,
    kind: 'event',
    pending: !!step.pending,
  }))
  const trackNodes = Object.entries(event.followUp || {}).map(([key, value]) => {
    const pending = !value || value === pendingText
    return {
      date: pending ? '持续追踪' : (event.updatedAt || '最新进展'),
      title: followUpLabels[key] || key,
      detail: pending ? pendingText : value,
      kind: 'track',
      pending,
    }
  })
  return [...eventNodes, ...trackNodes]
}
</script>

<template>
  <section id="events" class="section events-section">
    <div class="wrap">
      <div class="section-head">
        <div>
          <span class="eyebrow">EVENT WATCH</span>
          <h2>事件观察</h2>
          <p class="section-sub">以时光流呈现事件经过与后续追踪，按时间持续更新。</p>
        </div>
        <span v-if="updatedAt" class="updated-tag">数据更新于 {{ updatedAt }}</span>
      </div>

      <article v-for="event in events" :key="event.id" class="event-card">
        <div class="event-top">
          <div class="event-meta">
            <span class="chip">{{ event.sourceType }}</span>
            <span class="chip chip-plain">{{ event.date }}</span>
            <span class="chip" :class="event.status === 'tracking' ? 'chip-live' : 'chip-done'">
              {{ event.statusLabel }}
            </span>
          </div>
          <h3>{{ event.title }}</h3>
          <p class="event-summary">{{ event.summary }}</p>
          <a v-if="event.sourceUrl" class="source-link" :href="event.sourceUrl" target="_blank" rel="noopener">
            查看原始报道：{{ event.source }} <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div class="event-flow">
          <span class="flow-label">时光流</span>
          <FlowNotice class="flow-notice--top">
            以上仅收录已由公开渠道确认的信息，未经核实一律标注为<strong>“待公开信息确认”</strong>。
          </FlowNotice>
          <ol class="timeline">
            <li v-for="(step, i) in flowNodes(event)" :key="i" :class="{ pending: step.pending }">
              <div class="timeline-dot" aria-hidden="true"></div>
              <div class="timeline-content">
                <div class="flow-meta">
                  <span class="timeline-date">{{ step.date }}</span>
                  <span v-if="step.kind === 'track'" class="chip chip-track" :class="{ 'pending-chip': step.pending }">
                    {{ step.pending ? '待确认' : '已确认' }}
                  </span>
                </div>
                <strong>{{ step.title }}</strong>
                <p>{{ step.detail }}</p>
              </div>
            </li>
          </ol>
        </div>
      </article>
    </div>
  </section>
</template>
