// 「来源必须为官方新闻或通报」底层规则（所有事件必须满足）
//
// 目标：杜绝凭主观猜测给事件来源贴上「官方」标签。判定必须可据可依：
//   1) authority 取本模块枚举值之一（许可新闻机构 / 中央重点新闻网站 /
//      地方重点新闻网站 / 党政机关通报 / 转载官方通报或声明）；
//   2) basis 写明可公开查证的判定依据（许可证号、主管主办单位、发布机关等），不得空泛；
//   3) 转载类（reprint_bulletin）必须写出被转载的官方主体 authorityBody。
//
// 说明：商业门户（如新浪、中华网）自身无新闻采编许可时，只有其「转载官方通报 /
// 企业官方声明」的内容才可采信，且必须标明被转载的官方主体，不得把转载平台本身
// 当作官方新闻机构。
//
// 数据结构（event.officialSource）：
// {
//   authority: 'licensed_media' | 'central_news' | 'local_news'
//            | 'official_bulletin' | 'reprint_bulletin',
//   basis: string,          // 可查依据，非空
//   authorityBody?: string  // 官方发布主体，reprint_bulletin / official_bulletin 必填
// }

// 允许的作者性枚举：只认这几类官方来源，避免自由文本臆断
export const OFFICIAL_AUTHORITIES = Object.freeze({
  licensed_media: '持互联网新闻信息服务许可证的新闻机构',
  central_news: '中央重点新闻网站',
  local_news: '地方重点新闻网站',
  official_bulletin: '党政机关 / 监管部门官方通报',
  reprint_bulletin: '官方新闻机构转载的官方通报或官方声明',
})

const BODY_REQUIRED = new Set(['official_bulletin', 'reprint_bulletin'])
const clean = (v) => (typeof v === 'string' ? v.trim() : '')

// 校验事件的官方来源声明。返回错误字符串数组（空数组表示通过）。
export function validateOfficialSource(event, errors = []) {
  const o = event?.officialSource
  const prefix = `事件 ${event?.id || '?'} 的 officialSource（官方新闻/通报来源）`
  if (!o || typeof o !== 'object' || Array.isArray(o)) {
    errors.push(`${prefix} 缺失：必须声明官方来源类型与可查依据，不得猜测`)
    return errors
  }
  const authority = clean(o.authority)
  if (!(authority in OFFICIAL_AUTHORITIES)) {
    errors.push(`${prefix}.authority 非法：只能是 ${Object.keys(OFFICIAL_AUTHORITIES).join(' / ')} 之一`)
  }
  if (!clean(o.basis)) {
    errors.push(`${prefix}.basis 不能为空：必须写明可公开查证的判定依据（如许可证号、主管主办单位、发布机关）`)
  }
  if (BODY_REQUIRED.has(authority) && !clean(o.authorityBody)) {
    errors.push(`${prefix}.authorityBody 不能为空：转载/通报类必须标明被转载或发布通报的官方主体`)
  }
  return errors
}
