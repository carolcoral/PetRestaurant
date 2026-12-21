import illustrationUrl from '../assets/event-illustration.svg'
import { isImageUrl } from './imageUrl.js'
import { ILLUSTRATION, collectImageFromSources, douyinCoverSources, douyinVideoFileUrl, isUsableImageUrl } from './eventImageSource.js'

// 无公开可核实图片时使用的示意图地址（示意，非现场照片）
export const EVENT_PLACEHOLDER = illustrationUrl
// 数据文件中用该标记表示「使用本地示意图」，避免写入无法核实的现场图地址
const ILLUSTRATION_TOKEN = ILLUSTRATION

const clean = (value) => (typeof value === 'string' ? value.trim() : '')

// 新闻来源统一结构：{ name, url, imageUrl? }
// - url: 报道链接（前端渲染为超链接）
// - imageUrl: 从该来源报道获取的图片直链（可选，用于自动填充核心展示图）
// 兼容旧的单条 source/sourceUrl 字段
export function eventSources(event) {
  const raw = Array.isArray(event?.sources) && event.sources.length
    ? event.sources
    : [{ name: event?.source || '公开报道', url: event?.sourceUrl || '' }]

  const result = []
  const seen = new Set()
  for (const item of raw) {
    if (!item || (!item.name && !item.url && !item.imageUrl)) continue
    const name = clean(item.name) || '公开报道'
    const url = clean(item.url)
    const imageUrl = clean(item.imageUrl)
    // 按 name + url 去重，忽略纯空白差异
    const key = `${name}||${url}`
    if (seen.has(key)) continue
    seen.add(key)
    result.push({ name, url, imageUrl })
  }
  return result
}

// 判断一个来源是否给出了可用的图片地址：直接 imageUrl / 自身是图片直链的 url /
// 从来源报道文本（reportHtml、meta、html）自动采集到的图片直链。
function sourceImage(source) {
  if (!source) return ''
  if (source.imageUrl && source.imageUrl !== ILLUSTRATION_TOKEN) {
    return isUsableImageUrl(source.imageUrl) ? source.imageUrl : ''
  }
  if (isUsableImageUrl(source.url)) return source.url
  return collectImageFromSources([source])
}

// 事件核心展示图：
// 抖音事件优先用视频封面/首帧截图；再按来源自动获取图片（imageUrl，或本身就是图片直链的
// url，或从报道正文采集的图片），按 URL 去重；再合并显式 images；都没有才回退本地示意图。
export function eventImages(event) {
  const sources = eventSources(event)
  const result = []
  const seen = new Set()

  const push = (item) => {
    if (!item || typeof item.url !== 'string' || !item.url || seen.has(item.url)) return
    seen.add(item.url)
    result.push(item)
  }

  // 1) 抖音封面 / 原视频自动截图（第一帧）——抖音事件优先展示
  for (const cover of douyinCoverSources(event)) {
    push({
      url: cover.url,
      alt: cover.kind === 'screenshot' ? '抖音视频自动截图' : '抖音视频封面（第一帧）',
      caption: cover.kind === 'screenshot' ? '图片来源：抖音视频自动截图' : '图片来源：抖音视频默认封面',
      sourceName: '抖音',
      sourceUrl: clean(event?.douyinSource?.videoUrl),
    })
  }
  // 无封面图直链但有原视频文件直链时，交给画廊从视频首帧自动截图
  if (!result.length) {
    const videoFileUrl = douyinVideoFileUrl(event)
    if (videoFileUrl) {
      push({
        url: EVENT_PLACEHOLDER,
        videoFileUrl,
        alt: '抖音视频封面（第一帧，自动截图）',
        caption: '图片来源：抖音原视频首帧自动截图',
        sourceName: '抖音',
        sourceUrl: clean(event?.douyinSource?.videoUrl),
        placeholder: true,
      })
    }
  }

  // 2) 来源自动取图：遍历全部来源，任一来源采集到图片即可（按来源顺序取图）
  for (const source of sources) {
    const url = sourceImage(source)
    if (!url || url === ILLUSTRATION_TOKEN) continue
    push({
      url,
      alt: source.name ? `${source.name}报道配图` : (event?.title || '事件图片'),
      caption: source.name ? `图片来源：${source.name}` : '',
      // 只有来源 url 不是图片直链时才作为「查看来源」链接
      sourceName: source.name,
      sourceUrl: isImageUrl(source.url) ? '' : source.url,
    })
  }

  // 3) 显式 images（兼容旧的 #illustration 标记）
  const list = Array.isArray(event?.images) ? event.images : []
  for (const img of list) {
    if (!img || typeof img.url !== 'string' || !img.url) continue
    const placeholder = img.url === ILLUSTRATION_TOKEN
    push({
      url: placeholder ? EVENT_PLACEHOLDER : img.url,
      alt: clean(img.alt) || clean(img.caption) || event?.title || '事件图片',
      caption: clean(img.caption) || (placeholder ? '示意图（非事件现场照片）' : ''),
      placeholder,
      sourceName: clean(img.sourceName),
      sourceUrl: clean(img.sourceUrl),
    })
  }

  return result
}

// 详情页核心展示用图：有图片则展示，否则回退到示意图
export function displayImages(event) {
  const images = eventImages(event)
  if (images.length) return images
  return [{
    url: EVENT_PLACEHOLDER,
    alt: '餐饮场所与宠物主题示意图',
    caption: '示意图（非事件现场照片）',
    placeholder: true,
  }]
}
