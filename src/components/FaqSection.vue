<script setup>
defineProps({ faq: { type: Array, required: true } })
</script>

<template>
  <section id="faq" class="section faq-section">
    <div class="wrap faq-wrap">
      <div class="faq-head">
        <span class="eyebrow">FAQ</span>
        <h2>常见问题</h2>
      </div>
      <div class="faq-list">
        <details v-for="item in faq" :key="item.q">
          <summary>{{ item.q }}<span aria-hidden="true">＋</span></summary>
          <p>{{ item.a }}</p>
        </details>
      </div>
    </div>
  </section>
</template>
