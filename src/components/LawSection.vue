<script setup>
const props = defineProps({
  cards: { type: Array, required: true },
  laws: { type: Array, default: () => [] },
  note: { type: String, default: '' },
})
</script>

<template>
  <section id="law" class="section law-section">
    <div class="wrap">
      <p v-if="note" class="law-note notice-highlight">{{ note }}</p>
      <div class="section-head">
        <div>
          <span class="eyebrow">CIVIC GUIDE</span>
          <h2>法规与文明观察</h2>
          <p class="section-sub">普及公共食品安全常识，倡导理性、文明的公共讨论。</p>
        </div>
      </div>

      <!-- 概览卡片（保留原有 3 张） -->
      <div class="law-grid">
        <div v-for="(card, i) in cards" :key="card.title" class="law-card">
          <span class="law-index">0{{ i + 1 }}</span>
          <span class="chip chip-plain">{{ card.tag }}</span>
          <h3>{{ card.title }}</h3>
          <p>{{ card.desc }}</p>
        </div>
      </div>

      <!-- 法规详细内容 -->
      <div v-if="laws.length" class="law-detail">
        <div class="law-detail-head">
          <h3>法规条文速查</h3>
          <p>发布机关、具体条款、原文、影响与施行时间一览</p>
        </div>

        <details v-for="law in laws" :key="law.id" class="law-detail-card">
          <summary class="law-detail-summary">
            <div class="law-detail-title">
              <span class="chip">{{ law.category }}</span>
              <strong>{{ law.name }}</strong>
            </div>
            <div class="law-detail-meta">
              <span>发布机关：{{ law.authority }}</span>
              <span>施行：{{ law.effectiveDate }}</span>
              <span class="law-detail-count">{{ law.articles.length }} 条</span>
              <span class="law-detail-toggle" aria-hidden="true"></span>
            </div>
          </summary>

          <div class="law-detail-body">
            <p class="law-effective-note notice-highlight">{{ law.effectiveNote }}</p>

            <article v-for="article in law.articles" :key="article.no" class="law-article">
              <div class="law-article-head">
                <span class="law-article-no">{{ article.no }}</span>
                <h4>{{ article.title }}</h4>
                <span v-if="article.relevance" class="chip chip-plain">{{ article.relevance }}</span>
              </div>
              <div class="law-article-block">
                <span class="law-block-label">法规原文</span>
                <blockquote>{{ article.original }}</blockquote>
              </div>
              <div class="law-article-block">
                <span class="law-block-label">法规影响</span>
                <p>{{ article.impact }}</p>
              </div>
            </article>

            <a v-if="law.source && law.source.url" :href="law.source.url" target="_blank" rel="noopener noreferrer" class="law-source-link">
              查看官方来源：{{ law.source.label }} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </details>

      </div>
    </div>
  </section>
</template>
