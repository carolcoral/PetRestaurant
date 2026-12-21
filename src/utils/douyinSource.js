// 抖音曝光事件的详细来源信息
// 抖音事件（channel === 'douyin'）除通用 sources/evidence 外，还需单独标明：
// - videoUrl：精确到具体抖音视频的链接
// - authorNickname：视频发布人（账号）昵称
// - publishedAt：视频发布时间
// - coverUrl/screenshotUrl/videoFileUrl：封面图、自动截图、视频文件直链，用于事件图片自动展示
// 未公开、无法核实的字段按脱敏与不编造原则留空，前端统一标注「待公开信息确认」。

export const DOUYIN_PENDING = '待公开信息确认'

const clean = (v) => (typeof v === 'string' ? v.trim() : '')

// 判断是否为抖音事件
export function isDouyinEvent(event) {
  return event?.channel === 'douyin'
}

// 规范化抖音详细来源，供前端统一展示；非抖音事件返回 null
export function douyinSource(event) {
  if (!isDouyinEvent(event)) return null
  const raw = event?.douyinSource || {}
  return {
    platform: '抖音',
    videoUrl: clean(raw.videoUrl),
    authorNickname: clean(raw.authorNickname),
    publishedAt: clean(raw.publishedAt),
    note: clean(raw.note),
    // 图片自动采集：视频默认封面（第一帧）/ 原视频自动截图 / 视频文件直链（前端截首帧）
    coverUrl: clean(raw.coverUrl),
    screenshotUrl: clean(raw.screenshotUrl),
    videoFileUrl: clean(raw.videoFileUrl),
  }
}

// 展示用发布人昵称：无公开昵称时给出占位说明
export function douyinAuthorLabel(source) {
  return source?.authorNickname || DOUYIN_PENDING
}

// 展示用发布时间：无公开时间时给出占位说明
export function douyinPublishedLabel(source) {
  return source?.publishedAt || DOUYIN_PENDING
}
