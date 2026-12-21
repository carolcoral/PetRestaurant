<script setup>
import { computed, ref, watch } from 'vue'
import { filterEventsByQuery } from '../utils/eventSubject.js'
import SubjectTags from '../components/SubjectTags.vue'
import { subjectTags } from '../utils/eventSubject.js'
import { getDataFreshness } from '../utils/dataFreshness.js'
import { groupByChannel } from '../utils/eventChannel.js'
import { douyinSource, douyinPublishedLabel } from '../utils/douyinSource.js'

const props = defineProps({
  events: { type: Array, required: true },
  updatedAt: { type: String, default: '' },
})

const PAGE_SIZES = [10, 20, 50]

const query = ref('')
const activeChannel = ref('news')
const pageSize = ref(10)
const currentPage = ref(1)

// 搜索同时覆盖新闻与抖音采集的事件，命中的事件按渠道归入对应标签页
const filtered = computed(() => filterEventsByQuery(props.events, query.value))
const searching = computed(() => !!query.value.trim())
const freshness = computed(() => getDataFreshness(props.updatedAt))
const groups = computed(() => groupByChannel(filtered.value))
const activeGroup = computed(() => groups.value.find(g => g.key === activeChannel.value) || groups.value[0])
const activeList = computed(() => activeGroup.value?.events || [])

const totalPages = computed(() => Math.max(1, Math.ceil(activeList.value.length / pageSize.value)))
const pageNumbers = computed(() => Array.from({ length: totalPages.value }, (_, i) => i + 1))
const pagedEvents = computed(() =>
  activeList.value.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value)
)
const rangeStart = computed(() => activeList.value.length ? (currentPage.value - 1) * pageSize.value + 1 : 0)
const rangeEnd = computed(() => Math.min(currentPage.value * pageSize.value, activeList.value.length))

// 搜索命中总数（跨渠道），便于在单个标签页无结果时提示切换
const totalMatched = computed(() => filtered.value.length)
const otherGroup = computed(() => groups.value.find(g => g.key !== activeChannel.value))

watch([query, activeChannel, pageSize], () => { currentPage.value = 1 })

function countFor(key) {
  return groups.value.find(g => g.key === key)?.events.length || 0
}
function gotoPage(n) {
  if (n >= 1 && n <= totalPages.value) currentPage.value = n
}
function tagsFor(event) {
  return subjectTags(event)
}
function dyInfo(event) {
  return douyinSource(event)
}
</script>

<template>
  <section id="events-summary" class="section summary-section">
    <div class="wrap">
      <div class="section-head">
        <div>
          <span class="eyebrow">EVENT INDEX</span>
          <h2>事件汇总</h2>
          <p class="section-sub">共收录 {{ events.length }} 起公开事件。标题反映核心问题，点击查看事件经过与后续追踪。</p>
        </div>
        <div class="collection-status">
          <span class="freshness-badge" :class="`freshness-${freshness.level}`">
            <i class="freshness-dot" aria-hidden="true"></i>{{ freshness.label }}
          </span>
          <span v-if="updatedAt" class="updated-tag">数据更新于 {{ updatedAt }}</span>
        </div>
      </div>

      <div class="summary-notices">
        <p class="summary-note notice-highlight">以下仅收录已由公开渠道确认的信息，未经核实一律标注为“待公开信息确认”。</p>
        <p class="summary-freshness-note">采集状态由每日定时任务的「数据更新日期」判定：正常应每天更新；若显示「已 N 天未采集」，说明采集任务可能未正常执行。</p>
      </div>

      <div class="subject-search">
        <label class="subject-search-box">
          <span class="subject-search-icon" aria-hidden="true">⌕</span>
          <input
            v-model="query"
            type="search"
            class="subject-search-input"
            placeholder="搜索餐厅名、商场名、地区、抖音发布人或视频链接…"
            aria-label="按餐厅名、地区或抖音来源模糊搜索事件"
          />
          <button
            v-if="query"
            type="button"
            class="subject-search-clear"
            aria-label="清空搜索"
            @click="query = ''"
          >×</button>
        </label>
        <p class="subject-search-hint">
          <template v-if="searching">
            按「{{ query.trim() }}」共找到 {{ totalMatched }} 起相关事件（含抖音曝光），当前标签下 {{ activeList.length }} 起
          </template>
          <template v-else>
            支持按餐厅名称、商场名称、地区、抖音发布人或视频链接搜索；新闻与抖音事件分标签页展示
          </template>
        </p>
      </div>

      <!-- 新闻 / 抖音标签页切换：按渠道分别展示，命中数随搜索实时更新 -->
      <div class="channel-tabs" role="tablist" aria-label="事件来源渠道">
        <button
          v-for="group in groups"
          :key="group.key"
          type="button"
          role="tab"
          class="channel-tab"
          :class="[`channel-tab-${group.key}`, { active: activeChannel === group.key }]"
          :aria-selected="activeChannel === group.key"
          @click="activeChannel = group.key"
        >
          {{ group.label }}
          <span class="channel-tab-count">{{ countFor(group.key) }}</span>
        </button>
      </div>

      <template v-if="activeGroup">
        <div class="channel-tab-panel" role="tabpanel">
          <p class="channel-tab-desc">{{ activeGroup.desc }}</p>

          <div v-if="pagedEvents.length" class="summary-table" role="list">
            <a
              v-for="(event, i) in pagedEvents"
              :key="event.id"
              class="summary-row"
              role="listitem"
              :href="`#/events/${event.id}`"
            >
              <span class="summary-index">{{ String((currentPage - 1) * pageSize + i + 1).padStart(2, '0') }}</span>
              <span class="summary-main">
                <strong class="summary-title">{{ event.title }}</strong>
                <SubjectTags :tags="tagsFor(event)" />
                <span v-if="dyInfo(event)" class="summary-douyin-line">
                  <a v-if="dyInfo(event).videoUrl" :href="dyInfo(event).videoUrl" target="_blank" rel="noopener noreferrer" class="summary-video-link">抖音原视频 ↗</a>
                  <span v-else class="summary-video-link summary-video-pending">抖音视频待公开</span>
                  <span class="summary-douyin-meta">发布人：{{ dyInfo(event).authorNickname || '待公开' }} · {{ douyinPublishedLabel(dyInfo(event)) }}</span>
                </span>
                <span class="summary-desc">{{ event.summary }}</span>
                <span class="summary-meta">
                  <span class="chip chip-plain">{{ event.date }}</span>
                  <span class="chip chip-plain">{{ event.source }}</span>
                  <span class="chip" :class="event.status === 'tracking' ? 'chip-live' : 'chip-done'">{{ event.statusLabel }}</span>
                </span>
              </span>
              <span class="summary-arrow" aria-hidden="true">→</span>
            </a>
          </div>
          <div v-else class="subject-search-empty">
            <p>
              <template v-if="searching && totalMatched">
                「{{ activeGroup.label }}」标签下无匹配事件，其余 {{ totalMatched }} 起命中在
                <button type="button" class="inline-link" @click="activeChannel = otherGroup.key">「{{ otherGroup.label }}」标签</button>。
              </template>
              <template v-else-if="searching">
                没有找到与「{{ query.trim() }}」相关的事件。
              </template>
              <template v-else>
                {{ activeGroup.label }}暂无收录事件。
              </template>
            </p>
            <button v-if="searching" type="button" class="btn btn-outline" @click="query = ''">查看全部事件</button>
          </div>

          <!-- 分页：单页 10/20/50 可选 -->
          <div v-if="activeList.length" class="pagination">
            <div class="pagination-info">
              显示 {{ rangeStart }}–{{ rangeEnd }} / 共 {{ activeList.length }} 起
              <label class="pagination-size">
                每页
                <select v-model.number="pageSize" aria-label="每页显示事件数量">
                  <option v-for="size in PAGE_SIZES" :key="size" :value="size">{{ size }}</option>
                </select>
                条
              </label>
            </div>
            <nav class="pagination-nav" aria-label="事件分页">
              <button type="button" class="page-btn" :disabled="currentPage === 1" @click="gotoPage(currentPage - 1)">上一页</button>
              <button
                v-for="n in pageNumbers"
                :key="n"
                type="button"
                class="page-btn"
                :class="{ active: currentPage === n }"
                :aria-current="currentPage === n ? 'page' : undefined"
                @click="gotoPage(n)"
              >{{ n }}</button>
              <button type="button" class="page-btn" :disabled="currentPage === totalPages" @click="gotoPage(currentPage + 1)">下一页</button>
            </nav>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>
