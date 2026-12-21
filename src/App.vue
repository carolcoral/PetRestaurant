<script setup>
import { computed, watch, nextTick } from 'vue'
import site from './data/site.json'
import eventsData from './data/events.json'
import faqData from './data/faq.json'
import lawsData from './data/laws.json'
import { useRoute } from './router.js'
import SiteHeader from './components/SiteHeader.vue'
import HeroSection from './components/HeroSection.vue'
import StatsStrip from './components/StatsStrip.vue'
import HomeEvents from './components/HomeEvents.vue'
import LawSection from './components/LawSection.vue'
import FaqSection from './components/FaqSection.vue'
import SiteFooter from './components/SiteFooter.vue'
import EventsSummary from './views/EventsSummary.vue'
import EventDetail from './views/EventDetail.vue'

const route = useRoute()
const currentEvent = computed(() =>
  eventsData.events.find(e => e.id === route.value.id)
)

watch(route, async (value) => {
  window.scrollTo({ top: 0 })
  if (value.name === 'home' && value.anchor) {
    await nextTick()
    const el = document.getElementById(value.anchor)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }
}, { immediate: true })
</script>

<template>
  <SiteHeader :site="site" />

  <!-- 独立事件详情页 -->
  <template v-if="route.name === 'event'">
    <main v-if="currentEvent" class="view-main">
      <EventDetail :event="currentEvent" />
    </main>
    <main v-else class="view-main">
      <div class="wrap not-found">
        <h1>未找到该事件</h1>
        <p>该事件记录不存在或已移除。</p>
        <a class="btn btn-primary" href="#/events">返回事件汇总</a>
      </div>
    </main>
  </template>

  <!-- 独立事件汇总页 -->
  <template v-else-if="route.name === 'events'">
    <main class="view-main">
      <EventsSummary :events="eventsData.events" :updated-at="eventsData.updatedAt" />
    </main>
  </template>

  <!-- 首页（含锚点） -->
  <template v-else>
    <main>
      <HeroSection :site="site" :submit-clue-url="site.issueLinks.submitClue" :submit-appeal-url="site.issueLinks.submitAppeal" />
      <StatsStrip :stats="site.stats" />
      <HomeEvents :events="eventsData.events" :updated-at="eventsData.updatedAt" />
      <LawSection :cards="site.lawCards" :laws="lawsData.laws" :note="lawsData.note" />
      <FaqSection :faq="faqData.faq" />
    </main>
  </template>

  <SiteFooter :site="site" :submit-clue-url="site.issueLinks.submitClue" :submit-appeal-url="site.issueLinks.submitAppeal" />
</template>
