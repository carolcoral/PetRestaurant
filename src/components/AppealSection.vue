<script setup>
defineProps({ issueUrl: { type: String, required: true } })
</script>

<template>
  <section id="appeal" class="appeal-section">
    <div class="wrap appeal-inner">
      <span class="eyebrow">APPEAL</span>
      <h2>信息申诉</h2>
      <p>若您认为本站收录信息存在事实偏差、来源失效或涉及不当内容，可通过 Issue 提交申诉。请附上需要更正的内容说明与可核查的公开依据，我们会依据事实进行复核。</p>
      <a class="btn btn-light btn-lg" :href="issueUrl" target="_blank" rel="noopener">
        通过 Issue 提交申诉 <span aria-hidden="true">↗</span>
      </a>
    </div>
  </section>
</template>
