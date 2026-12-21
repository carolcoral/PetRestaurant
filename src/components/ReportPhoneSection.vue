<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  data: { type: Object, required: true },
})

const selected = ref('')
const regions = computed(() => props.data.regions || [])
const hotlines = computed(() => props.data.nationalHotlines || [])
const current = computed(() => regions.value.find(r => r.name === selected.value) || null)

// 拨号链接：只保留数字、+、-，避免注入
const telHref = (num) => `tel:${String(num).replace(/[^\d+-]/g, '')}`
</script>

<template>
  <section id="report-phone" class="section report-section">
    <div class="wrap report-wrap">
      <p class="report-note notice-highlight">{{ data.note }}</p>
      <div class="report-head">
        <span class="eyebrow">REPORT HOTLINE</span>
        <h2>市监局举报电话查询</h2>
        <p class="section-sub">选择所在地区，快速查询当地市场监督管理部门公开投诉举报电话。</p>
      </div>

      <div class="report-body">
        <div class="report-select-box">
          <label for="region-select" class="report-label">选择地区</label>
          <div class="report-select-wrap">
            <select id="region-select" v-model="selected" class="report-select">
              <option value="" disabled>请选择省级行政区</option>
              <option v-for="r in regions" :key="r.name" :value="r.name">{{ r.name }}</option>
            </select>
            <span class="report-select-arrow" aria-hidden="true">▾</span>
          </div>

          <div v-if="current" class="report-result">
            <span class="report-result-org">{{ current.org }}</span>
            <a :href="telHref(current.phone)" class="report-result-phone">
              {{ current.phone }} <span aria-hidden="true">📞</span>
            </a>
            <span class="report-result-tip">点击号码可直接拨号</span>
          </div>
          <p v-else class="report-placeholder">请先选择一个地区以显示对应联系方式</p>
        </div>

        <div class="report-hotlines">
          <h3>全国统一热线</h3>
          <a
            v-for="h in hotlines"
            :key="h.label"
            :href="telHref(h.number)"
            class="hotline-item"
          >
            <div class="hotline-main">
              <strong>{{ h.label }}</strong>
              <span>{{ h.desc }}</span>
            </div>
            <span class="hotline-number">{{ h.number }} <span aria-hidden="true">↗</span></span>
          </a>
        </div>
      </div>

    </div>
  </section>
</template>
