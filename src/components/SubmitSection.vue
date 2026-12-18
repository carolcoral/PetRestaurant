<script setup>
defineProps({ links: { type: Array, required: true } })
</script>

<template>
  <section id="submit" class="section submit-section">
    <div class="wrap">
      <div class="submit-grid">
        <div class="submit-copy">
          <span class="eyebrow">PARTICIPATE</span>
          <h2>让每一条线索<br />都被认真对待</h2>
          <p>如果您发现新的公开报道或可核查的线索，欢迎通过 Issue 提交；如果发现本站信息有误，也可随时提出申诉。</p>
        </div>
        <div class="submit-actions">
          <a class="action-card" :href="links[0].href" target="_blank" rel="noopener">
            <span class="action-icon">＋</span>
            <span class="action-text">
              <strong>提交线索 / Issue</strong>
              <small>提交新的公开报道与可核查事实</small>
            </span>
            <span class="action-arrow" aria-hidden="true">↗</span>
          </a>
          <a class="action-card" href="#appeal">
            <span class="action-icon">↺</span>
            <span class="action-text">
              <strong>提交申诉</strong>
              <small>对已收录信息提出更正或复核</small>
            </span>
            <span class="action-arrow" aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </div>
  </section>
</template>
