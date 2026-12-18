import fs from 'node:fs'
import path from 'node:path'

const dataDir = path.resolve('src/data')
const requiredFiles = ['site.json', 'events.json', 'faq.json']
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf8'))

for (const file of requiredFiles) {
  if (!fs.existsSync(path.join(dataDir, file))) throw new Error(`缺少数据文件: ${file}`)
  readJson(file)
  console.log(`✓ ${file} 合法`)
}

const { events, updatedAt } = readJson('events.json')
if (!Array.isArray(events)) throw new Error('events.json: events 必须是数组')
if (!/^\d{4}-\d{2}-\d{2}$/.test(updatedAt || '')) throw new Error('events.json: updatedAt 格式应为 YYYY-MM-DD')

const requiredEventFields = ['id', 'title', 'date', 'sourceType', 'source', 'status', 'statusLabel', 'summary', 'timeline', 'followUp']
const requiredFollowUp = ['restaurantResponse', 'penalty', 'ownerHandling']
const ids = new Set()

for (const event of events) {
  for (const field of requiredEventFields) {
    if (!(field in event)) throw new Error(`事件 ${event.id || '?'} 缺少字段: ${field}`)
  }
  if (ids.has(event.id)) throw new Error(`事件 id 重复: ${event.id}`)
  ids.add(event.id)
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
}

// 敏感信息粗筛：拒绝手机号、身份证号
const allText = JSON.stringify(events)
if (/1[3-9]\d{9}/.test(allText)) throw new Error('events.json 疑似包含手机号，请脱敏')
if (/\d{17}[\dXx]/.test(allText)) throw new Error('events.json 疑似包含身份证号，请脱敏')

console.log(`✓ events.json: ${events.length} 条事件，结构合法且无常见敏感信息`)
