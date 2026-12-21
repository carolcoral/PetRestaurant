// 法规科普与举报电话数据校验
// 规则要点：
// 1) 法规须含发布机关、具体条款号、来源链接、原文、影响、施行时间；
// 2) 施行时间须为合法日期；
// 3) 举报电话须为公开单位号码，不得含手机号/身份证等个人敏感信息。

const HTTP_URL = /^https?:\/\/\S+$/i
const DATE = /^\d{4}-\d{2}-\d{2}$/
const PHONE = /^(?:\d{3,4}-?)?\d{5,8}$|^\d{3,5}$/

export function validateLaws(data) {
  const errors = []
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return ['laws.json 根节点必须是对象']
  }
  if (!Array.isArray(data.laws) || data.laws.length === 0) {
    errors.push('laws.json: laws 必须是非空数组')
    return errors
  }
  const ids = new Set()
  data.laws.forEach((law, li) => {
    const tag = `laws[${li}]${law && law.id ? `(${law.id})` : ''}`
    if (!law || typeof law !== 'object' || Array.isArray(law)) {
      errors.push(`${tag} 必须是对象`)
      return
    }
    if (typeof law.id !== 'string' || !law.id.trim()) errors.push(`${tag} 缺少 id`)
    else if (ids.has(law.id)) errors.push(`${tag} id 重复: ${law.id}`)
    else ids.add(law.id)
    for (const field of ['name', 'category', 'authority']) {
      if (typeof law[field] !== 'string' || !law[field].trim()) {
        errors.push(`${tag} 缺少字段: ${field}`)
      }
    }
    if (!DATE.test(law.effectiveDate || '')) {
      errors.push(`${tag}.effectiveDate 格式应为 YYYY-MM-DD`)
    }
    if (typeof law.effectiveNote !== 'string' || !law.effectiveNote.trim()) {
      errors.push(`${tag} 缺少 effectiveNote（施行时间说明）`)
    }
    if (!law.source || typeof law.source.url !== 'string' || !HTTP_URL.test(law.source.url)) {
      errors.push(`${tag}.source.url 必须是可跳转的 http(s) 官方来源链接`)
    }
    if (!Array.isArray(law.articles) || law.articles.length === 0) {
      errors.push(`${tag}.articles 必须是非空数组`)
      return
    }
    law.articles.forEach((a, ai) => {
      const at = `${tag}.articles[${ai}]`
      if (!a || typeof a !== 'object' || Array.isArray(a)) {
        errors.push(`${at} 必须是对象`)
        return
      }
      for (const field of ['no', 'title', 'original', 'impact']) {
        if (typeof a[field] !== 'string' || !a[field].trim()) {
          errors.push(`${at} 缺少字段: ${field}`)
        }
      }
    })
  })
  return errors
}

export function validateReportPhones(data) {
  const errors = []
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return ['report-phones.json 根节点必须是对象']
  }
  if (!Array.isArray(data.nationalHotlines) || data.nationalHotlines.length === 0) {
    errors.push('report-phones.json: nationalHotlines 必须是非空数组')
  } else {
    data.nationalHotlines.forEach((h, i) => {
      if (typeof h.number !== 'string' || !/^\d{3,5}$/.test(h.number)) {
        errors.push(`nationalHotlines[${i}].number 应为短号码`)
      }
    })
  }
  if (!Array.isArray(data.regions) || data.regions.length === 0) {
    errors.push('report-phones.json: regions 必须是非空数组')
    return errors
  }
  const names = new Set()
  data.regions.forEach((r, i) => {
    const tag = `regions[${i}]${r && r.name ? `(${r.name})` : ''}`
    if (!r || typeof r !== 'object' || Array.isArray(r)) {
      errors.push(`${tag} 必须是对象`)
      return
    }
    if (typeof r.name !== 'string' || !r.name.trim()) errors.push(`${tag} 缺少 name`)
    else if (names.has(r.name)) errors.push(`${tag} 地区重复: ${r.name}`)
    else names.add(r.name)
    if (typeof r.phone !== 'string' || !PHONE.test(r.phone)) {
      errors.push(`${tag}.phone 格式不合法: ${r.phone}`)
    }
    if (typeof r.org !== 'string' || !r.org.trim()) errors.push(`${tag} 缺少 org（公开机构名称）`)
  })
  // 不得混入个人手机号 / 身份证号（粗筛）
  const allText = JSON.stringify(data)
  if (/\b1[3-9]\d{9}\b/.test(allText)) errors.push('report-phones.json 疑似包含个人手机号')
  if (/\b\d{17}[\dXx]\b/.test(allText)) errors.push('report-phones.json 疑似包含身份证号')
  return errors
}
