<script setup>
defineProps({ site: { type: Object, required: true } })
const nav = [
  { label: '首页', href: '#home' },
  { label: '事件观察', href: '#events' },
  { label: '法规科普', href: '#law' },
  { label: '常见问题', href: '#faq' },
]
</script>

<template>
  <header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="#home" aria-label="返回首页">
        <span class="brand-mark" aria-hidden="true">P</span>
        <span class="brand-text">
          <strong>{{ site.siteName }}</strong>
          <small>{{ site.siteNameEn }}</small>
        </span>
      </a>
      <nav class="nav" aria-label="主导航">
        <a v-for="item in nav" :key="item.href" :href="item.href">{{ item.label }}</a>
      </nav>
      <div class="header-actions">
        <a class="btn btn-ghost" href="#appeal">申诉</a>
        <a class="btn btn-primary" :href="site.links[0].href" target="_blank" rel="noopener">提交线索</a>
      </div>
    </div>
  </header>
</template>
