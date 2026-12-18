<script setup>
import site from './data/site.json'
import eventsData from './data/events.json'
import faqData from './data/faq.json'
import SiteHeader from './components/SiteHeader.vue'
import HeroSection from './components/HeroSection.vue'
import StatsStrip from './components/StatsStrip.vue'
import EventTimeline from './components/EventTimeline.vue'
import LawSection from './components/LawSection.vue'
import SubmitSection from './components/SubmitSection.vue'
import FaqSection from './components/FaqSection.vue'
import AppealSection from './components/AppealSection.vue'
import SiteFooter from './components/SiteFooter.vue'
</script>

<template>
  <SiteHeader :site="site" />
  <main>
    <HeroSection :site="site" />
    <StatsStrip :stats="site.stats" />
    <EventTimeline :events="eventsData.events" :updated-at="eventsData.updatedAt" />
    <LawSection :cards="site.lawCards" />
    <SubmitSection :links="site.links" />
    <FaqSection :faq="faqData.faq" />
    <AppealSection :issue-url="site.links[0].href" />
  </main>
  <SiteFooter :site="site" />
</template>
