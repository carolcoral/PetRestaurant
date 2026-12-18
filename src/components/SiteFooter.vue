<script setup>
defineProps({ site: { type: Object, required: true } })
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
      <p class="footer-note">{{ site.notice }}</p>
      <p class="footer-copy">© {{ new Date().getFullYear() }} {{ site.siteName }} · 公开信息整理，非官方发布渠道</p>
    </div>
  </footer>
</template>
