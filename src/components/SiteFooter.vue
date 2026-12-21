<script setup>
import { useSiteStats } from '../utils/siteStats.js'

defineProps({
  site: { type: Object, required: true },
  submitClueUrl: { type: String, required: true },
  submitAppealUrl: { type: String, required: true },
})
const { pageViews, visitors, online } = useSiteStats()
const nav = [
  { label: '首页', href: '#home' },
  { label: '事件观察', href: '#/events' },
  { label: '法规科普', href: '#law' },
  { label: '常见问题', href: '#faq' },
]
</script>

<template>
  <footer class="site-footer">
    <div class="wrap footer-inner">
      <div class="footer-brand">
        <span class="brand-mark" aria-hidden="true">P</span>
        <div>
          <strong>{{ site.siteName }}</strong>
          <p>{{ site.tagline }}</p>
        </div>
      </div>
      <nav class="footer-nav" aria-label="页脚导航">
        <a v-for="item in nav" :key="item.href" :href="item.href">{{ item.label }}</a>
        <a :href="submitClueUrl" target="_blank" rel="noopener">提交线索 <span aria-hidden="true">↗</span></a>
        <a :href="submitAppealUrl" target="_blank" rel="noopener">信息申诉 <span aria-hidden="true">↗</span></a>
      </nav>
      <div class="footer-disclaimer">
        <span class="footer-disclaimer-label">使用说明</span>
        <p>{{ site.notice }}</p>
      </div>
      <p class="footer-copy">© {{ new Date().getFullYear() }} {{ site.siteName }} · 公开信息整理，非官方发布渠道</p>
    </div>
  </footer>

  <aside class="stats-banner" aria-label="站点访问统计">
    <div class="stats-banner-inner">
      <span class="stats-banner-label">站点数据</span>
      <span class="stats-banner-item">累计访问 <strong>{{ pageViews }}</strong></span>
      <span class="stats-banner-item">访客 <strong>{{ visitors }}</strong></span>
      <span class="stats-banner-item">当前在线 <strong>{{ online }}</strong></span>
    </div>
  </aside>
</template>
