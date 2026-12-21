<script setup>
defineProps({
  text: {
    type: String,
    default: '以上仅收录已由公开渠道确认的信息，未经核实一律标注为“待公开信息确认”。',
  },
})
</script>

<template>
  <aside class="flow-notice notice-highlight" role="note">
    <span class="flow-notice-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
        <circle cx="12" cy="12" r="10" fill="currentColor" opacity=".12" />
        <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6" />
        <path d="M12 10.5v6" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        <circle cx="12" cy="7.5" r="1.2" fill="currentColor" />
      </svg>
    </span>
    <div class="flow-notice-body">
      <strong class="flow-notice-title">信息说明</strong>
      <p class="flow-notice-text"><slot>{{ text }}</slot></p>
    </div>
  </aside>
</template>
