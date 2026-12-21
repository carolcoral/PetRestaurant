// 事件图片自动采集的底层规则，供采集任务、数据校验与单测共享。
//
// 目标：让「抖音曝光事件」与「新闻报道事件」都能从来源自动获得可核实的图片：
//   - 抖音：优先用视频默认封面图（第一帧），没有封面时可按视频文件直链截取首帧；
//   - 新闻：依次扫描多个来源，任一来源采集到图片直链即采用，避免单一来源失效导致无图。
// 只接受 http(s) 图片直链；无法核实出处的图片一律回退 #illustration，不编造。

import { isImageUrl } from './imageUrl.js'

export const ILLUSTRATION = '#illustration'

const clean = (v) => (typeof v === 'string' ? v.trim() : '')
const HTTP_URL = /^https?:\/\/\S+$/i

// 图片直链必须是可访问的 http(s) 地址且带图片扩展名（含 /newscontent 这类后缀）。
export function isUsableImageUrl(value) {
  const url = clean(value)
  return HTTP_URL.test(url) && isImageUrl(url)
}

// 从任意文本（报道 HTML、JSON 元数据）中自动采集第一个图片直链。
// 支持 <img src>、og:image、以及裸图片 URL，自动转义 HTML 实体与 JSON 反斜杠。
export function pickImageUrl(text) {
  if (typeof text !== 'string' || !text) return ''
  const normalized = text
    .replace(/\\u002F/gi, '/')
    .replace(/\\\//g, '/')
    .replace(/&amp;/gi, '&')
  const candidates = normalized.match(/https?:\/\/[^\s"'<>\\)\]}]+/gi) || []
  return candidates.find(isUsableImageUrl) || ''
}

// 多个来源中只要任意一个采集到图片即可（按 sources 顺序取第一张有效图片）。
// 每个来源可按 reportHtml / meta 提供待扫描文本，也可直接给出 imageUrl 图片直链。
export function collectImageFromSources(sources = []) {
  const list = Array.isArray(sources) ? sources : []
  for (const source of list) {
    if (!source || typeof source !== 'object') continue
    const direct = clean(source.imageUrl)
    if (isUsableImageUrl(direct)) return direct
    if (isUsableImageUrl(source.url) && !clean(source.name)) return source.url
    const text = [source.reportHtml, source.meta, source.html].filter(Boolean).join('\n')
    const found = pickImageUrl(text)
    if (found) return found
  }
  return ''
}

// 抖音视频 ID：精确到 /video/<id>，或 19 位左右的纯数字视频 ID。
export function douyinVideoId(value) {
  const url = clean(value)
  const match = url.match(/^https?:\/\/(?:www\.)?douyin\.com\/video\/(\d+)/i)
  if (match) return match[1]
  if (/^\d{15,25}$/.test(url)) return url
  return ''
}

// 抖音封面图 / 首帧截图来源（按优先级）：
//  1) douyinSource.coverUrl：采集到的视频默认封面图（第一帧）直链；
//  2) douyinSource.screenshotUrl：从原视频自动截取的画面直链；
//  3) douyinSource.videoFileUrl：视频文件直链，前端 <video> 预加载首帧后 canvas 截图；
//  4) douyinSource.videoUrl 对应的视频页若附带封面直链，也可写入 coverUrl。
// 说明：抖音页面常有反爬与登录限制，无法稳定在线抓取时，由采集任务把已核实的封面/
// 截图直链写入上述字段；前端只用图片直链展示，绝不把报道链接当图片。
export function douyinCoverSources(event) {
  const raw = event?.douyinSource || {}
  const result = []
  const push = (value, kind) => {
    const url = clean(value)
    if (isUsableImageUrl(url)) result.push({ url, kind })
  }
  push(raw.coverUrl, 'cover')
  push(raw.screenshotUrl, 'screenshot')
  return result
}

export function douyinVideoFileUrl(event) {
  const url = clean(event?.douyinSource?.videoFileUrl)
  return HTTP_URL.test(url) ? url : ''
}
