import { ref, onMounted, onUnmounted } from 'vue'

// 站点统计：累计访问 / 访客数走第三方持久化计数，在线人数按同源活跃标签页心跳估算。
// 静态站点没有后端，在线数以「本浏览器当前打开的标签页数」近似，超时自动回收。

const ONLINE_KEY = '__site_online_tabs__'
const HEARTBEAT_MS = 15000
const ONLINE_TIMEOUT_MS = 45000
const JSONP_TIMEOUT_MS = 8000
const COUNT_API = 'https://busuanzi.ibruce.info/busuanzi'

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // 存储不可用时静默降级
  }
}

function fetchCounts() {
  return new Promise((resolve, reject) => {
    const callback = `__site_count_${Date.now()}_${Math.floor(Math.random() * 1e6)}`
    const script = document.createElement('script')
    let done = false

    const cleanup = () => {
      delete window[callback]
      script.remove()
    }
    const timer = setTimeout(() => {
      if (done) return
      done = true
      cleanup()
      reject(new Error('count timeout'))
    }, JSONP_TIMEOUT_MS)

    window[callback] = (data) => {
      if (done) return
      done = true
      clearTimeout(timer)
      cleanup()
      resolve(data || {})
    }
    script.onerror = () => {
      if (done) return
      done = true
      clearTimeout(timer)
      cleanup()
      reject(new Error('count error'))
    }
    script.src = `${COUNT_API}?jsonpCallback=${callback}`
    document.head.appendChild(script)
  })
}

export function useSiteStats() {
  const pageViews = ref('—')
  const visitors = ref('—')
  const online = ref(0)

  const tabId = `${Date.now()}-${Math.random().toString(36).slice(2)}`
  let timer = null

  function beat() {
    const now = Date.now()
    const tabs = readJson(ONLINE_KEY, {})
    for (const id of Object.keys(tabs)) {
      if (now - tabs[id] > ONLINE_TIMEOUT_MS) delete tabs[id]
    }
    tabs[tabId] = now
    writeJson(ONLINE_KEY, tabs)
    online.value = Object.keys(tabs).length
  }

  function leave() {
    const tabs = readJson(ONLINE_KEY, {})
    delete tabs[tabId]
    writeJson(ONLINE_KEY, tabs)
  }

  function onVisible() {
    if (!document.hidden) beat()
  }

  function onStorage(event) {
    if (event.key !== ONLINE_KEY) return
    const tabs = readJson(ONLINE_KEY, {})
    const now = Date.now()
    for (const id of Object.keys(tabs)) {
      if (now - tabs[id] > ONLINE_TIMEOUT_MS) delete tabs[id]
    }
    online.value = Object.keys(tabs).length
  }

  async function loadCounts() {
    try {
      const data = await fetchCounts()
      const pv = data.site_pv ?? data.page_pv
      const uv = data.site_uv ?? data.page_uv
      if (pv != null) pageViews.value = String(pv)
      if (uv != null) visitors.value = String(uv)
    } catch {
      // 第三方计数不可用时保留「—」，不影响页面
    }
  }

  onMounted(() => {
    loadCounts()
    beat()
    timer = setInterval(beat, HEARTBEAT_MS)
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('storage', onStorage)
    window.addEventListener('beforeunload', leave)
  })

  onUnmounted(() => {
    if (timer) clearInterval(timer)
    document.removeEventListener('visibilitychange', onVisible)
    window.removeEventListener('storage', onStorage)
    window.removeEventListener('beforeunload', leave)
    leave()
  })

  return { pageViews, visitors, online }
}
