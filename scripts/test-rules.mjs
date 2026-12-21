// 规则单测：图片直链识别 + 内容提取可溯源校验（无第三方依赖）
import assert from 'node:assert/strict'
import { isImageUrl } from '../src/utils/imageUrl.js'
import { isUsableImageUrl, pickImageUrl, collectImageFromSources, douyinCoverSources, douyinVideoId } from '../src/utils/eventImageSource.js'
import { validateEvidence } from '../src/utils/evidence.js'
import { validateOfficialSource } from '../src/utils/officialSource.js'
import { validateLaws, validateReportPhones } from '../src/utils/lawData.js'
import { getDataFreshness } from '../src/utils/dataFreshness.js'
import { filterEventsByQuery } from '../src/utils/eventSubject.js'

let passed = 0
const test = (name, fn) => {
  try { fn(); passed++; console.log(`  ✓ ${name}`) }
  catch (e) { console.error(`  ✗ ${name}: ${e.message}`); process.exitCode = 1 }
}

console.log('图片直链识别:')
test('常规图片直链', () => assert.equal(isImageUrl('https://x.com/a.png'), true))
test('带查询串/锚点', () => {
  assert.equal(isImageUrl('https://x.com/a.jpg?w=1'), true)
  assert.equal(isImageUrl('https://x.com/a.webp#frag'), true)
})
test('观察者网 /newscontent 后缀仍识别为图片', () =>
  assert.equal(isImageUrl('https://i.guancha.cn/news/mainland/84d20276703f42799a333317ee66d12c.png/newscontent'), true))
test('普通报道链接不误判为图片', () => {
  assert.equal(isImageUrl('https://www.guancha.cn/ZhengZhi/2026_12_18_912920.shtml'), false)
  assert.equal(isImageUrl('https://news.cn/story/123'), false)
})

console.log('事件图片自动采集（抖音封面/首帧 + 新闻多来源任一成功即可）:')
test('http(s) 图片直链可用（含 /newscontent 后缀）', () => {
  assert.equal(isUsableImageUrl('https://imgm.gmw.cn/a.jpg'), true)
  assert.equal(isUsableImageUrl('https://i.guancha.cn/x.png/newscontent'), true)
  assert.equal(isUsableImageUrl('https://news.cn/story/1'), false)
  assert.equal(isUsableImageUrl('//imgm.gmw.cn/a.jpg'), false)
})
test('从报道 HTML 自动采集首个图片直链', () => {
  const html = '<img src="https://imgm.gmw.cn/a.jpg"> <img src="https://imgm.gmw.cn/b.jpg">'
  assert.equal(pickImageUrl(html), 'https://imgm.gmw.cn/a.jpg')
})
test('多来源中只要任一来源采集到图片即可', () => {
  const sources = [
    { name: '来源A', url: 'https://a.cn/report' },
    { name: '来源B', url: 'https://b.cn/report', imageUrl: 'https://imgm.gmw.cn/a.jpg' },
    { name: '来源C', url: 'https://c.cn/report' },
  ]
  assert.equal(collectImageFromSources(sources), 'https://imgm.gmw.cn/a.jpg')
})
test('来源报道正文含图片时自动采集', () => {
  const sources = [{ name: '光明网', url: 'https://m.gmw.cn/a', reportHtml: '<img src="https://imgm.gmw.cn/x.jpg">' }]
  assert.equal(collectImageFromSources(sources), 'https://imgm.gmw.cn/x.jpg')
})
test('全部来源都没有图片时返回空串（回退示意图）', () => {
  assert.equal(collectImageFromSources([{ name: 'A', url: 'https://a.cn/x' }]), '')
})
test('抖音视频 ID 从链接精确提取', () => {
  assert.equal(douyinVideoId('https://www.douyin.com/video/7625630975271177472'), '7625630975271177472')
  assert.equal(douyinVideoId('https://news.cn/a'), '')
})
test('抖音封面图直链优先于截图，非法地址忽略', () => {
  const e = { douyinSource: { coverUrl: 'https://p26.douyinpic.com/cover.webp', screenshotUrl: 'https://p11.douyinpic.com/shot.webp', videoUrl: 'https://www.douyin.com/video/7625630975271177472' } }
  assert.deepEqual(douyinCoverSources(e), [
    { url: 'https://p26.douyinpic.com/cover.webp', kind: 'cover' },
    { url: 'https://p11.douyinpic.com/shot.webp', kind: 'screenshot' },
  ])
})

console.log('evidence（内容提取可溯源）校验:')
const base = () => ({
  id: 't', summary: '事件概述',
  subject: { restaurant: '某店', region: '', mall: '', location: '' },
  images: [], timeline: [{ detail: '经过' }],
  followUp: { restaurantResponse: '待公开信息确认', penalty: '待公开信息确认', ownerHandling: '待公开信息确认' },
  sources: [{ name: '来源', url: 'https://news.cn/a' }],
})
test('可核验：字段有出处与正文摘录时通过', () => {
  const e = base()
  e.evidence = {
    status: 'verified',
    subject: { restaurant: { sourceUrl: 'https://news.cn/a', quote: '正文提到某店' } },
    summary: { sourceUrl: 'https://news.cn/a', quote: '正文概述' },
    images: [], timeline: [{ sourceUrl: 'https://news.cn/a', quote: '正文经过' }],
    followUp: {},
  }
  assert.deepEqual(validateEvidence(e), [])
})
test('拒绝编造：sourceUrl 不在本事件 sources 中', () => {
  const e = base()
  e.evidence = {
    status: 'verified',
    subject: { restaurant: { sourceUrl: 'https://fake.cn/x', quote: '编造' } },
    summary: { sourceUrl: 'https://news.cn/a', quote: '正文概述' },
    timeline: [{ sourceUrl: 'https://news.cn/a', quote: '正文经过' }],
    followUp: {},
  }
  const errs = validateEvidence(e)
  assert.ok(errs.some(x => x.includes('不在本事件 sources')))
})
test('拒绝无摘录：quote 为空', () => {
  const e = base()
  e.evidence = {
    status: 'verified',
    subject: { restaurant: { sourceUrl: 'https://news.cn/a', quote: '' } },
    summary: { sourceUrl: 'https://news.cn/a', quote: '正文概述' },
    timeline: [{ sourceUrl: 'https://news.cn/a', quote: '正文经过' }],
    followUp: {},
  }
  assert.ok(validateEvidence(e).some(x => x.includes('缺少新闻正文摘录')))
})
test('无来源链接必须标 unverified 且不得声称出处', () => {
  const e = base()
  e.sources = [{ name: '来源', url: '' }]
  e.evidence = {
    status: 'unverified', note: '暂无链接',
    subject: { restaurant: { pending: true } },
    summary: { pending: true }, timeline: [{ pending: true }], followUp: {}, images: [],
  }
  assert.deepEqual(validateEvidence(e), [])
})


console.log('officialSource（来源必须为官方新闻/通报，判定可据可依）:')
const officialBase = () => ({
  id: 'o',
  officialSource: {
    authority: 'licensed_media',
    basis: '页脚公示互联网新闻信息服务许可证 31220170001',
  },
})
test('合法：许可新闻机构且依据非空时通过', () =>
  assert.deepEqual(validateOfficialSource(officialBase()), []))
test('合法：转载官方通报且标明官方主体时通过', () => {
  const e = officialBase()
  e.officialSource = {
    authority: 'reprint_bulletin',
    basis: '正文转载雁塔区市监局情况通报',
    authorityBody: '西安市雁塔区市场监督管理局',
  }
  assert.deepEqual(validateOfficialSource(e), [])
})
test('拒绝猜测：缺失 officialSource', () =>
  assert.ok(validateOfficialSource({ id: 'o' }).some(x => x.includes('缺失'))))
test('拒绝非法来源类型：不在枚举内', () => {
  const e = officialBase()
  e.officialSource.authority = 'self_media'
  assert.ok(validateOfficialSource(e).some(x => x.includes('authority 非法')))
})
test('拒绝空依据：basis 为空', () => {
  const e = officialBase()
  e.officialSource.basis = '  '
  assert.ok(validateOfficialSource(e).some(x => x.includes('basis 不能为空')))
})
test('拒绝转载类缺官方主体：authorityBody 为空', () => {
  const e = officialBase()
  e.officialSource = { authority: 'reprint_bulletin', basis: '正文转载官方通报' }
  assert.ok(validateOfficialSource(e).some(x => x.includes('authorityBody 不能为空')))
})



console.log('lawData（法规与举报电话）校验:')
const sampleLaws = {
  laws: [{
    id: 'x', name: '某法', category: '法律', authority: '全国人大常委会',
    effectiveDate: '2020-01-01', effectiveNote: '说明',
    source: { label: '官方', url: 'https://flk.npc.gov.cn/a' },
    articles: [{ no: '第一条', title: '标题', original: '原文', impact: '影响' }],
  }],
}
test('合法法规数据通过', () => assert.deepEqual(validateLaws(sampleLaws), []))
test('拒绝缺少条款原文', () => {
  const d = structuredClone(sampleLaws); d.laws[0].articles[0].original = ''
  assert.ok(validateLaws(d).some(x => x.includes('original')))
})
test('拒绝非法施行日期', () => {
  const d = structuredClone(sampleLaws); d.laws[0].effectiveDate = '2020/01/01'
  assert.ok(validateLaws(d).some(x => x.includes('effectiveDate')))
})
test('拒绝无官方来源链接', () => {
  const d = structuredClone(sampleLaws); d.laws[0].source.url = 'javascript:void(0)'
  assert.ok(validateLaws(d).some(x => x.includes('source.url')))
})
const samplePhones = {
  nationalHotlines: [{ label: '12315', number: '12315', desc: '热线' }],
  regions: [{ name: '北京市', phone: '010-12315', org: '北京市市场监督管理局' }],
}
test('合法举报电话数据通过', () => assert.deepEqual(validateReportPhones(samplePhones), []))
test('拒绝个人手机号', () => {
  const d = structuredClone(samplePhones); d.regions[0].phone = '13800138000'
  assert.ok(validateReportPhones(d).some(x => x.includes('手机号')))
})
test('拒绝重复地区', () => {
  const d = structuredClone(samplePhones); d.regions.push({ ...d.regions[0] })
  assert.ok(validateReportPhones(d).some(x => x.includes('重复')))
})


console.log('数据采集心跳（updatedAt 新鲜度）:')
const now = new Date(2026, 11, 21, 12, 0, 0) // 2026-12-21 本地中午
test('当天更新 -> fresh（今日已采集）', () => {
  assert.equal(getDataFreshness('2026-12-21', now).level, 'fresh')
  assert.equal(getDataFreshness('2026-12-21', now).label, '今日已采集')
})
test('昨天更新 -> fresh（容忍定时任务跨日）', () => {
  assert.equal(getDataFreshness('2026-12-20', now).level, 'fresh')
  assert.equal(getDataFreshness('2026-12-20', now).label, '昨日已采集')
})
test('超过 1 天未更新 -> stale，并显示天数', () => {
  const r = getDataFreshness('2026-12-18', now)
  assert.equal(r.level, 'stale')
  assert.equal(r.daysAgo, 3)
  assert.match(r.label, /3 天未采集/)
})
test('缺失或非法日期 -> unknown', () => {
  assert.equal(getDataFreshness('', now).level, 'unknown')
  assert.equal(getDataFreshness('2026/12/21', now).level, 'unknown')
})

console.log('事件搜索（新闻 + 抖音采集事件）:')
const searchEvents = [
  { id: 'news-1', title: '新闻事件', summary: '新闻报道', source: '某新闻', sourceType: '新闻报道', subject: { restaurant: '十尾鲜火锅', region: '江苏南京', mall: '', location: '' } },
  { id: 'douyin-1', title: '抖音事件', summary: '视频曝光', source: '抖音曝光', sourceType: '抖音曝光', channel: 'douyin', subject: { restaurant: '豪德亨牛排', region: '浙江台州温岭', mall: '', location: '' }, douyinSource: { videoUrl: 'https://www.douyin.com/video/7611822195324489011', authorNickname: '吃货曝光号', publishedAt: '2026-02-26' } },
]
test('空查询返回全部（含抖音）', () => assert.equal(filterEventsByQuery(searchEvents, '').length, 2))
test('按新闻主体字段命中', () => {
  assert.deepEqual(filterEventsByQuery(searchEvents, '十尾鲜').map(e => e.id), ['news-1'])
})
test('抖音事件按餐厅/地区字段命中', () => {
  assert.deepEqual(filterEventsByQuery(searchEvents, '温岭').map(e => e.id), ['douyin-1'])
})
test('抖音事件按发布人昵称命中', () => {
  assert.deepEqual(filterEventsByQuery(searchEvents, '吃货曝光号').map(e => e.id), ['douyin-1'])
})
test('抖音事件按视频链接命中', () => {
  assert.deepEqual(filterEventsByQuery(searchEvents, 'douyin.com/video/7611822195324489011').map(e => e.id), ['douyin-1'])
})
test('多关键词 AND 命中抖音事件', () => {
  assert.deepEqual(filterEventsByQuery(searchEvents, '豪德亨 2026-02-26').map(e => e.id), ['douyin-1'])
})

if (!process.exitCode) console.log(`\n✓ 规则单测通过（${passed} 项）`)