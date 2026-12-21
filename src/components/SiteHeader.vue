<script setup>
defineProps({
  site: { type: Object, required: true },
})
const nav = [
  { label: '首页', href: '#home' },
  { label: '事件观察', href: '#/events' },
  { label: '法规科普', href: '#law' },
  { label: '常见问题', href: '#faq' },
  { label: '提交线索', href: 'https://github.com/carolcoral/PetRestaurant/issues/new?template=submit-clue.yml', external: true },
  { label: '信息申诉', href: 'https://github.com/carolcoral/PetRestaurant/issues/new?template=submit-appeal.yml', external: true },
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
        <a
          v-for="item in nav"
          :key="item.href"
          :href="item.href"
          :target="item.external ? '_blank' : undefined"
          :rel="item.external ? 'noopener' : undefined"
        >{{ item.label }}</a>
      </nav>
    </div>
  </header>
</template>
