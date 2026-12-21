<script setup>
defineProps({
  site: { type: Object, required: true },
  submitClueUrl: { type: String, required: true },
  submitAppealUrl: { type: String, required: true },
})
</script>

<template>
  <section id="home" class="hero">
    <div class="hero-glow" aria-hidden="true"></div>
    <div class="wrap hero-inner">
      <div class="hero-copy">
        <span class="eyebrow">{{ site.tagline }}</span>
        <h1>让公共事件<br /><em>有记录，可追溯</em></h1>
        <p class="hero-desc">{{ site.intro }}</p>
        <div class="hero-ctas">
          <a class="btn btn-primary btn-lg" :href="submitClueUrl" target="_blank" rel="noopener">
            提交线索 / Issue
            <span aria-hidden="true">↗</span>
          </a>
          <a class="btn btn-outline btn-lg" :href="submitAppealUrl" target="_blank" rel="noopener">信息申诉 <span aria-hidden="true">↗</span></a>
        </div>
        <p class="hero-note notice-highlight">{{ site.notice }}</p>
      </div>
      <div class="hero-panel" aria-hidden="true">
        <div class="panel-card panel-main">
          <span class="panel-kicker">PUBLIC RECORD</span>
          <div class="panel-bars">
            <span style="height: 46%"></span><span style="height: 72%"></span>
            <span style="height: 58%"></span><span style="height: 90%"></span>
            <span style="height: 66%"></span><span style="height: 78%"></span>
          </div>
          <div class="panel-foot"><span>信息汇总</span><span>持续更新</span></div>
        </div>
        <div class="panel-card panel-float panel-float-a">公开来源 · 可核查</div>
        <div class="panel-card panel-float panel-float-b">追踪后续进展</div>
      </div>
    </div>
  </section>
</template>
