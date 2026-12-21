<script setup>
import { computed } from 'vue'
import { flowNodes, pendingText } from '../utils/eventFlow.js'
import { displayImages, eventSources } from '../utils/eventMedia.js'
import { subjectTags } from '../utils/eventSubject.js'
import { channelMeta } from '../utils/eventChannel.js'
import { douyinSource } from '../utils/douyinSource.js'
import DouyinSourceCard from '../components/DouyinSourceCard.vue'
import SubjectTags from '../components/SubjectTags.vue'
import EventGallery from '../components/EventGallery.vue'
import EventSources from '../components/EventSources.vue'
import FlowNotice from '../components/FlowNotice.vue'

const props = defineProps({
  event: { type: Object, required: true },
})

const images = computed(() => displayImages(props.event))
const sources = computed(() => eventSources(props.event))
const tags = computed(() => subjectTags(props.event))
const dySource = computed(() => douyinSource(props.event))
</script>

<template>
  <article class="section detail-section">
    <div class="wrap detail-wrap">
      <a class="detail-back" href="#/events">← 返回事件汇总</a>

      <div class="detail-header">
        <div class="event-meta">
          <span class="chip channel-chip" :class="`channel-${channelMeta(event).key}`">{{ channelMeta(event).label }}</span>
          <span class="chip chip-plain">{{ event.date }}</span>
          <span class="chip" :class="event.status === 'tracking' ? 'chip-live' : 'chip-done'">{{ event.statusLabel }}</span>
        </div>
        <div class="detail-subject-head">
          <span class="subject-section-label">涉事主体</span>
          <SubjectTags :tags="tags" />
        </div>
        <DouyinSourceCard
          v-if="dySource"
          :source="dySource"
          :subject="event.subject"
        />
        <h1 class="detail-title">{{ event.title }}</h1>
        <p class="detail-summary">{{ event.summary }}</p>
        <EventGallery :images="images" />
        <EventSources :sources="sources" :limit="3" />
      </div>

      <div class="detail-flow">
        <span class="flow-label">时光流</span>
        <FlowNotice class="flow-notice--top">
          以上仅收录已由公开渠道确认的信息，未经核实一律标注为<strong>“{{ pendingText }}”</strong>。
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
    </div>
  </article>
</template>
