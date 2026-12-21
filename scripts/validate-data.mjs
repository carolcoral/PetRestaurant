import fs from 'node:fs'
import path from 'node:path'
import { validateEvidence } from '../src/utils/evidence.js'
import { validateOfficialSource } from '../src/utils/officialSource.js'
import { validateLaws, validateReportPhones } from '../src/utils/lawData.js'

const dataDir = path.resolve('src/data')
const requiredFiles = ['site.json', 'events.json', 'faq.json', 'laws.json', 'report-phones.json']
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf8'))

for (const file of requiredFiles) {
  if (!fs.existsSync(path.join(dataDir, file))) throw new Error(`缺少数据文件: ${file}`)
  readJson(file)
  console.log(`✓ ${file} 合法`)
}

const { events, updatedAt } = readJson('events.json')
if (!Array.isArray(events)) throw new Error('events.json: events 必须是数组')
if (!/^\d{4}-\d{2}-\d{2}$/.test(updatedAt || '')) throw new Error('events.json: updatedAt 格式应为 YYYY-MM-DD')

const requiredEventFields = ['id', 'title', 'date', 'channel', 'sourceType', 'source', 'status', 'statusLabel', 'summary', 'timeline', 'followUp', 'images', 'sources', 'subject', 'evidence', 'officialSource']
const requiredFollowUp = ['restaurantResponse', 'penalty', 'ownerHandling']
const ids = new Set()

for (const event of events) {
  for (const field of requiredEventFields) {
    if (!(field in event)) throw new Error(`事件 ${event.id || '?'} 缺少字段: ${field}`)
  }
  if (ids.has(event.id)) throw new Error(`事件 id 重复: ${event.id}`)
  ids.add(event.id)
  // 事件来源渠道：news（新闻报道）/ douyin（抖音曝光），用于前端独立模块分类显示
  if (!['news', 'douyin'].includes(event.channel)) {
    throw new Error(`事件 ${event.id} 的 channel 非法：只能是 news / douyin 之一`)
  }
  if (event.channel === 'douyin' && !event.id.startsWith('douyin-')) {
    throw new Error(`事件 ${event.id} 为抖音渠道，id 应以 douyin- 开头`)
  }
  // 抖音曝光事件必须提供详细来源 douyinSource：精确到视频 url、发布人昵称、发布时间，
  // 未公开字段留空字符串（由前端标注待公开），不得编造。
  if (event.channel === 'douyin') {
    const ds = event.douyinSource
    if (!ds || typeof ds !== 'object' || Array.isArray(ds)) {
      throw new Error(`事件 ${event.id} 为抖音渠道，必须提供 douyinSource 详细来源`)
    }
    for (const key of ['videoUrl', 'authorNickname', 'publishedAt']) {
      if (!(key in ds) || typeof ds[key] !== 'string') {
        throw new Error(`事件 ${event.id} 的 douyinSource.${key} 必须是字符串`)
      }
    }
    // 精确视频 url：必须是可跳转的抖音视频链接，精确到 /video/<id>
    if (ds.videoUrl && !/^https?:\/\/(www\.)?douyin\.com\/video\/\d+/.test(ds.videoUrl)) {
      throw new Error(`事件 ${event.id} 的 douyinSource.videoUrl 必须是精确到 /video/<id> 的抖音视频链接`)
    }
    if ('note' in ds && typeof ds.note !== 'string') {
      throw new Error(`事件 ${event.id} 的 douyinSource.note 必须是字符串`)
    }
    // 图片自动采集：封面/截图/视频文件直链应为字符串；封面与截图须为 http(s) 图片直链
    for (const key of ['coverUrl', 'screenshotUrl', 'videoFileUrl']) {
      if (key in ds && typeof ds[key] !== 'string') {
        throw new Error(`事件 ${event.id} 的 douyinSource.${key} 必须是字符串`)
      }
    }
  }
  if (!Array.isArray(event.timeline) || event.timeline.length === 0) {
    throw new Error(`事件 ${event.id} 的 timeline 不能为空`)
  }
  for (const field of requiredFollowUp) {
    if (!(field in event.followUp)) throw new Error(`事件 ${event.id} 的 followUp 缺少字段: ${field}`)
  }
  for (const step of event.timeline) {
    if (!step.date || !step.title || !step.detail) {
      throw new Error(`事件 ${event.id} 的时间线条目缺少 date/title/detail`)
    }
  }
  // 涉事主体（底层规则：所有事件必须提供）：餐厅名/地区/商场/位置，未公开的字段留空字符串，不得编造
  if (!event.subject || typeof event.subject !== 'object' || Array.isArray(event.subject)) {
    throw new Error(`事件 ${event.id} 的 subject（涉事主体）必须是对象`)
  }
  for (const key of ['restaurant', 'region', 'mall', 'location']) {
    if (!(key in event.subject)) {
      throw new Error(`事件 ${event.id} 的 subject 缺少字段: ${key}`)
    }
    if (typeof event.subject[key] !== 'string') {
      throw new Error(`事件 ${event.id} 的 subject.${key} 必须是字符串`)
    }
  }

  // 底层规则（所有事件必须满足）：图片从来源自动获取，来源支持新标签页超链接
  // 1) 核心展示图 images：非空数组，每项须有非空 url（#illustration 表示示意图）
  if (!Array.isArray(event.images) || event.images.length === 0) {
    throw new Error(`事件 ${event.id} 缺少 images（核心展示图，底层规则必需）`)
  }
  for (const img of event.images) {
    if (!img || typeof img !== 'object' || Array.isArray(img)) {
      throw new Error(`事件 ${event.id} 的 images 条目必须是对象`)
    }
    if (typeof img.url !== 'string' || !img.url.trim()) {
      throw new Error(`事件 ${event.id} 的 images 条目缺少 url`)
    }
    if ('alt' in img && typeof img.alt !== 'string') {
      throw new Error(`事件 ${event.id} 的 images.alt 必须是字符串`)
    }
    if ('caption' in img && typeof img.caption !== 'string') {
      throw new Error(`事件 ${event.id} 的 images.caption 必须是字符串`)
    }
  }
  // 2) 消息来源 sources：非空数组，每项须有 name 与 url 字段（url 可为空，据实标注）
  if (!Array.isArray(event.sources) || event.sources.length === 0) {
    throw new Error(`事件 ${event.id} 缺少 sources（消息来源，底层规则必需）`)
  }
  for (const src of event.sources) {
    if (!src || typeof src !== 'object' || Array.isArray(src)) {
      throw new Error(`事件 ${event.id} 的 sources 条目必须是对象`)
    }
    if (typeof src.name !== 'string' || !src.name.trim()) {
      throw new Error(`事件 ${event.id} 的 sources 条目缺少 name`)
    }
    if (!('url' in src) || typeof src.url !== 'string') {
      throw new Error(`事件 ${event.id} 的 sources 条目缺少 url 字段（应保留超链接地址，无则留空字符串）`)
    }
    if ('imageUrl' in src && typeof src.imageUrl !== 'string') {
      throw new Error(`事件 ${event.id} 的 sources.imageUrl 必须是字符串`)
    }
  }

  // 底层规则（所有事件必须满足）：来源必须为官方新闻或通报，判定可据可依、不得猜测
  const officialErrors = validateOfficialSource(event)
  if (officialErrors.length) {
    throw new Error(`事件 ${event.id || '?'} 的官方来源校验未通过:\n  - ${officialErrors.join('\n  - ')}`)
  }

  // 底层规则（所有事件必须满足）：内容提取可溯源（evidence）
  // 有值的字段必须标注来源链接与正文摘录，且链接必须来自本事件 sources 并可跳转核验；
  // 无公开来源的字段必须留空 / 待确认并标注 pending，绝不编造出处。
  const evidenceErrors = validateEvidence(event)
  if (evidenceErrors.length) {
    throw new Error(`事件 ${event.id} 的 evidence（内容提取可溯源）校验未通过:\n  - ${evidenceErrors.join('\n  - ')}`)
  }
}

// 法规科普数据校验：条款、来源、原文、影响、施行时间齐全
const lawErrors = validateLaws(readJson('laws.json'))
if (lawErrors.length) {
  throw new Error('laws.json 校验未通过:\n  - ' + lawErrors.join('\n  - '))
}
const lawsObj = readJson('laws.json')
const lawCount = lawsObj.laws.reduce((n, l) => n + l.articles.length, 0)
console.log(`✓ laws.json: ${lawsObj.laws.length} 部法规 / ${lawCount} 个条款，字段齐全`)

// 举报电话数据校验：公开号码、地区完整、无个人信息
const phoneErrors = validateReportPhones(readJson('report-phones.json'))
if (phoneErrors.length) {
  throw new Error('report-phones.json 校验未通过:\n  - ' + phoneErrors.join('\n  - '))
}
const phoneObj = readJson('report-phones.json')
console.log(`✓ report-phones.json: ${phoneObj.regions.length} 个地区 / ${phoneObj.nationalHotlines.length} 条全国热线，无个人敏感信息`)

// 敏感信息粗筛：拒绝手机号、身份证号
const allText = JSON.stringify(events)
if (/(?<!\d)1[3-9]\d{9}(?!\d)/.test(allText)) throw new Error('events.json 疑似包含手机号，请脱敏')
if (/(?<!\d)\d{17}[\dXx](?!\d)/.test(allText)) throw new Error('events.json 疑似包含身份证号，请脱敏')

console.log(`✓ events.json: ${events.length} 条事件，结构合法且无常见敏感信息`)
