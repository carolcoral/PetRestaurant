// 「内容提取可溯源」底层规则（所有事件必须满足）
//
// 目标：保证采集到的每个事件都能追溯到原始报道——
//   1) 新闻来源可跳转访问原文；
//   2) 涉事主体、图片、概述、时间线、后续追踪等关键字段，都能从新闻正文中总结提取，
//      并标注出处链接与正文摘录（quote），便于逐条核验。
//
// 两种模式：
//   A. 可核验（sources 中存在可跳转的 http(s) 报道链接）：
//      有值的字段必须给出 { sourceUrl, quote }：
//        - sourceUrl 必须是本事件 sources 中可跳转的报道链接（非图片直链）；
//        - quote 为新闻正文摘录/配图说明（非空）。
//      无公开值的字段留空 / 待确认，证据用 { pending: true }，绝不编造出处。
//   B. 未核验（暂无任何可跳转来源链接，多为历史记录）：
//      evidence 必须显式声明 status: "unverified" 与 note，表示暂无法跳转原文核验；
//      此时内容字段不应填写 sourceUrl/quote 声称来自正文，等待补录真实来源后再升级为 A。
//
// 数据结构（event.evidence）：
// {
//   status: 'verified' | 'unverified',  // 默认 verified；无来源链接时必须为 unverified
//   note?: string,                      // unverified 时说明原因
//   subject:   { restaurant, region, mall, location },
//   summary:   { sourceUrl, quote } | { pending: true },
//   images:    [ { url, sourceUrl, quote } | { pending: true } ],
//   timeline:  [ { sourceUrl, quote } | { pending: true } ],
//   followUp:  { restaurantResponse, penalty, ownerHandling }
// }

import { isImageUrl } from './imageUrl.js'

export const EVIDENCE_PENDING = '待公开信息确认'
const HTTP_URL = /^https?:\/\/\S+$/i

const clean = (v) => (typeof v === 'string' ? v.trim() : '')
const isFilled = (v) => {
  const s = clean(v)
  return !!s && s !== EVIDENCE_PENDING
}

// 本事件中可跳转访问原文的来源链接集合
export function verifiableSourceUrls(event) {
  const urls = new Set()
  const sources = Array.isArray(event?.sources) ? event.sources : []
  for (const src of sources) {
    const url = clean(src?.url)
    if (HTTP_URL.test(url) && !isImageUrl(url)) urls.add(url)
  }
  const fallback = clean(event?.sourceUrl)
  if (HTTP_URL.test(fallback) && !isImageUrl(fallback)) urls.add(fallback)
  return urls
}

// 校验单条证据项。filled=字段是否有值；label=报错字段名；strict=是否要求来源与摘录。
function checkItem(item, filled, label, allowedUrls, errors, strict) {
  const prefix = `evidence.${label}`
  if (!filled) {
    if (item && !item.pending && (clean(item.sourceUrl) || clean(item.quote))) {
      errors.push(`${prefix}: 字段无公开值时证据应标注 pending，不应填写来源或摘录`)
    }
    return
  }
  if (!strict) {
    // 未核验模式：有值也应显式 pending，不得声称来自正文
    if (item && (clean(item.sourceUrl) || clean(item.quote))) {
      errors.push(`${prefix}: 暂无可跳转来源，不得填写来源或正文摘录（应先补录真实来源链接）`)
    }
    return
  }
  if (!item || typeof item !== 'object' || Array.isArray(item)) {
    errors.push(`${prefix}: 有值的字段必须提供证据对象 { sourceUrl, quote }`)
    return
  }
  const sourceUrl = clean(item.sourceUrl)
  const quote = clean(item.quote)
  if (!HTTP_URL.test(sourceUrl) || isImageUrl(sourceUrl)) {
    errors.push(`${prefix}.sourceUrl: 必须是来源中可跳转的 http(s) 报道链接`)
  } else if (!allowedUrls.has(sourceUrl)) {
    errors.push(`${prefix}.sourceUrl: 链接不在本事件 sources 中，无法核验出处 (${sourceUrl})`)
  }
  if (!quote) errors.push(`${prefix}.quote: 缺少新闻正文摘录，无法证明内容来自原文`)
}

const SUBJECT_KEYS = ['restaurant', 'region', 'mall', 'location']
const FOLLOWUP_KEYS = ['restaurantResponse', 'penalty', 'ownerHandling']

// 校验一个事件的 evidence。返回错误字符串数组（空数组表示通过）。
export function validateEvidence(event, errors = []) {
  const ev = event.evidence
  if (!ev || typeof ev !== 'object' || Array.isArray(ev)) {
    errors.push(`事件 ${event.id || '?'} 缺少 evidence（内容提取可溯源证据）`)
    return errors
  }
  const allowed = verifiableSourceUrls(event)
  const strict = allowed.size > 0
  const declared = ev.status || 'verified'
  if (strict && declared === 'unverified') {
    errors.push(`事件 ${event.id} 已有可跳转来源链接，evidence.status 应为 verified`)
  }
  if (!strict && declared !== 'unverified') {
    errors.push(`事件 ${event.id} 无可跳转来源链接，evidence.status 必须为 unverified 并注明 note`)
  }
  if (!strict && !clean(ev.note)) {
    errors.push(`事件 ${event.id} 的 evidence.note 不能为空，需说明暂无法核验的原因`)
  }

  const subject = ev.subject || {}
  for (const key of SUBJECT_KEYS) {
    checkItem(subject[key], isFilled(event?.subject?.[key]), `subject.${key}`, allowed, errors, strict)
  }
  checkItem(ev.summary, isFilled(event?.summary), 'summary', allowed, errors, strict)

  const images = Array.isArray(event?.images) ? event.images : []
  const imageEv = Array.isArray(ev.images) ? ev.images : []
  images.forEach((img, i) => {
    const filled = isFilled(img?.url) && img.url !== '#illustration'
    const item = imageEv[i]
    if (!filled) {
      if (item && (clean(item.sourceUrl) || clean(item.quote))) {
        errors.push(`evidence.images[${i}]: 示意图不应填写来源或摘录`)
      }
      return
    }
    checkItem(item, true, `images[${i}]`, allowed, errors, strict)
  })

  const timeline = Array.isArray(event?.timeline) ? event.timeline : []
  const timelineEv = Array.isArray(ev.timeline) ? ev.timeline : []
  timeline.forEach((step, i) => {
    checkItem(timelineEv[i], isFilled(step?.detail), `timeline[${i}]`, allowed, errors, strict)
  })

  const followEv = ev.followUp || {}
  const followUp = event?.followUp || {}
  for (const key of FOLLOWUP_KEYS) {
    checkItem(followEv[key], isFilled(followUp[key]), `followUp.${key}`, allowed, errors, strict)
  }
  return errors
}
