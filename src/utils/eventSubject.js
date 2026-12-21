// 涉事主体信息提取与模糊搜索
// 主体字段：restaurant(餐厅名称)、region(地区)、mall(商场)、location(位置)
// 出于脱敏与不编造原则，未公开确切名称的字段留空，前端明确标注「待公开」。

export const SUBJECT_PENDING = '待公开信息确认'

const SUBJECT_FIELDS = [
  { key: 'restaurant', label: '餐厅' },
  { key: 'region', label: '地区' },
  { key: 'mall', label: '商场' },
  { key: 'location', label: '位置' },
]

// 生成一个字段值（去空白，过滤「待公开信息确认」这类占位值）
function fieldValue(subject, key) {
  const value = typeof subject?.[key] === 'string' ? subject[key].trim() : ''
  return value && value !== SUBJECT_PENDING ? value : ''
}

// 提取涉事主体标签，供列表与详情页显示
export function subjectTags(event) {
  const subject = event?.subject || {}
  const tags = []
  for (const { key, label } of SUBJECT_FIELDS) {
    const value = fieldValue(subject, key)
    if (value) tags.push({ key, label, value })
  }
  // 餐厅名与商场名均无公开信息时，给出明确标注而非留白
  const hasName = tags.some(t => t.key === 'restaurant' || t.key === 'mall')
  if (!hasName) {
    tags.push({ key: 'pending', label: '', value: '涉事主体名称待公开', pending: true })
  }
  return tags
}

// 事件可被搜索的文本：主体各字段 + 标题 + 概述 + 抖音曝光事件的专属来源信息。
// 抖音采集事件（channel=douyin）的发布人、发布时间、视频链接、来源类型一并纳入，
// 保证搜索结果同时覆盖新闻与抖音两类事件。
export function subjectSearchText(event) {
  const subject = event?.subject || {}
  const ds = event?.douyinSource || {}
  return [
    subject.restaurant, subject.mall, subject.region, subject.location,
    event?.title, event?.summary,
    event?.sourceType, event?.source,
    ds.videoUrl, ds.authorNickname, ds.publishedAt,
  ]
    .filter(v => typeof v === 'string')
    .join(' ')
    .toLocaleLowerCase()
}

// 单条事件是否命中模糊搜索：按空白拆分关键词，全部子串匹配（AND）
export function matchesSubjectQuery(event, query) {
  const q = String(query || '').trim().toLocaleLowerCase()
  if (!q) return true
  const text = subjectSearchText(event)
  return q.split(/\s+/).filter(Boolean).every(term => text.includes(term))
}

// 按模糊搜索过滤事件列表；空查询返回全部（含新闻与抖音渠道）
export function filterEventsByQuery(events, query) {
  const list = Array.isArray(events) ? events : []
  if (!String(query || '').trim()) return list
  return list.filter(e => matchesSubjectQuery(e, query))
}
