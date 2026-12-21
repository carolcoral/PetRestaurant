import { ref, computed } from 'vue'

function parse(hash) {
  let h = (hash || '').replace(/^#/, '')
  if (!h || h === '/' || h === '/home') return { name: 'home', anchor: '' }
  if (h === '/events' || h === 'events') return { name: 'events', anchor: '' }
  if (h.startsWith('/events/')) {
    const id = decodeURIComponent(h.slice('/events/'.length))
    return { name: 'event', id, anchor: '' }
  }
  // 其余视为首页锚点（如 #law / #faq）
  return { name: 'home', anchor: h.replace(/^\//, '') }
}

export function useRoute() {
  const hash = ref(typeof window !== 'undefined' ? window.location.hash : '')
  if (typeof window !== 'undefined') {
    window.addEventListener('hashchange', () => { hash.value = window.location.hash })
  }
  return computed(() => parse(hash.value))
}
