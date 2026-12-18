<script setup>
const props = defineProps({ events: { type: Array, required: true }, updatedAt: { type: String, default: '' } })
const expanded = new Set()
function toggle(id) {
  if (expanded.has(id)) expanded.delete(id)
  else expanded.add(id)
}
</script>

<template>
  <section id="events" class="section events-section">
    <div class="wrap">
      <div class="section-head">
        <div>
          <span class="eyebrow">EVENT WATCH</span>
          <h2>事件观察</h2>
          <p class="section-sub">基于公开来源整理，按时间线持续追踪事件后续。</p>
        </div>
        <span v-if="updatedAt" class="updated-tag">数据更新于 {{ updatedAt }}</span>
      </div>

      <article v-for="event in events" :key="event.id" class="event-card">
        <div class="event-top">
          <div class="event-meta">
            <span class="chip">{{ event.sourceType }}</span>
            <span class="chip chip-plain">{{ event.date }}</span>
            <span class="chip" :class="event.status === 'tracking' ? 'chip-live' : 'chip-done'">
              {{ event.statusLabel }}
            </span>
          </div>
          <h3>{{ event.title }}</h3>
          <p class="event-summary">{{ event.summary }}</p>
          <a v-if="event.sourceUrl" class="source-link" :href="event.sourceUrl" target="_blank" rel="noopener">
            查看原始报道：{{ event.source }} <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div class="event-body">
          <ol class="timeline">
            <li v-for="(step, i) in event.timeline" :key="i" :class="{ pending: step.pending }">
              <div class="timeline-dot" aria-hidden="true"></div>
              <div class="timeline-content">
                <span class="timeline-date">{{ step.date }}</span>
                <strong>{{ step.title }}</strong>
                <p>{{ step.detail }}</p>
              </div>
            </li>
          </ol>

          <div class="followup">
            <h4>后续追踪</h4>
            <dl>
              <div>
                <dt>场所处理情况</dt>
                <dd>{{ event.followUp.restaurantResponse }}</dd>
              </div>
              <div>
                <dt>相关处理信息</dt>
                <dd>{{ event.followUp.penalty }}</dd>
              </div>
              <div>
                <dt>当事方后续回应</dt>
                <dd>{{ event.followUp.ownerHandling }}</dd>
              </div>
            </dl>
            <p class="followup-note">以上仅收录已由公开渠道确认的信息，未经核实一律标注为“待公开信息确认”。</p>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>
