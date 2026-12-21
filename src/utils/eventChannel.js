// 事件来源渠道：news（新闻报道）/ douyin（抖音曝光）
// 用于首页与事件汇总页的独立模块分类显示。
export const CHANNELS = [
  { key: 'news', label: '新闻报道', desc: '来自公开新闻报道与官方通报的事件' },
  { key: 'douyin', label: '抖音曝光', desc: '由抖音平台视频曝光、经公开报道核实的事件' },
]

export function channelKey(event) {
  return event?.channel === 'douyin' ? 'douyin' : 'news'
}

export function channelMeta(event) {
  const key = channelKey(event)
  return CHANNELS.find(c => c.key === key) || CHANNELS[0]
}

// 按渠道分组，保持各渠道内原有（按日期）顺序
export function groupByChannel(events) {
  const list = Array.isArray(events) ? events : []
  return CHANNELS.map(c => ({
    ...c,
    events: list.filter(e => channelKey(e) === c.key),
  }))
}
