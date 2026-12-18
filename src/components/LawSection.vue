<script setup>
defineProps({ cards: { type: Array, required: true } })
</script>

<template>
  <section id="law" class="section law-section">
    <div class="wrap">
      <div class="section-head">
        <div>
          <span class="eyebrow">CIVIC GUIDE</span>
          <h2>法规与文明观察</h2>
          <p class="section-sub">普及公共食品安全常识，倡导理性、文明的公共讨论。</p>
        </div>
      </div>
      <div class="law-grid">
        <div v-for="(card, i) in cards" :key="card.title" class="law-card">
          <span class="law-index">0{{ i + 1 }}</span>
          <span class="chip chip-plain">{{ card.tag }}</span>
          <h3>{{ card.title }}</h3>
          <p>{{ card.desc }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
