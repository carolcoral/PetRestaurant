// 数据采集心跳：根据 events.json 的 updatedAt 判断采集任务是否按定时任务（每日 09:00）正常更新。
// 用于前端直观展示「数据采集功能是否正常执行」。
const DAY_MS = 24 * 60 * 60 * 1000
const EXPECTED_INTERVAL_DAYS = 1

// 解析 YYYY-MM-DD 为本地当天 00:00 的时间戳
function parseDate(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null
  const [y, m, d] = str.split('-').map(Number)
  const ts = new Date(y, m - 1, d).getTime()
  return Number.isNaN(ts) ? null : ts
}

// 返回 { level, label, daysAgo }：
//   fresh  采集正常（今天/昨天更新，容忍定时任务跨日边界）
//   stale  采集可能异常（超过 1 天未更新）
//   unknown 无法判断（updatedAt 缺失或格式非法）
export function getDataFreshness(updatedAt, now = new Date()) {
  const updated = parseDate(updatedAt)
  if (updated === null) return { level: 'unknown', label: '采集状态未知', daysAgo: null }

  // 以本地日历日差值计算，避免时分秒干扰
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const daysAgo = Math.max(0, Math.round((today - updated) / DAY_MS))

  if (daysAgo <= EXPECTED_INTERVAL_DAYS) {
    return { level: 'fresh', label: daysAgo === 0 ? '今日已采集' : '昨日已采集', daysAgo }
  }
  return { level: 'stale', label: `已 ${daysAgo} 天未采集`, daysAgo }
}
