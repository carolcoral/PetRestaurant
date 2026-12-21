export const followUpLabels = {
  restaurantResponse: '场所处理情况',
  penalty: '相关处理信息',
  ownerHandling: '当事方后续回应',
}

export const pendingText = '待公开信息确认'

// 将事件经过与后续追踪项合并为一条时光流，按记录顺序呈现
export function flowNodes(event) {
  const eventNodes = (event.timeline || []).map(step => ({
    date: step.date,
    title: step.title,
    detail: step.detail,
    kind: 'event',
    pending: !!step.pending,
  }))
  const trackNodes = Object.entries(event.followUp || {}).map(([key, value]) => {
    const pending = !value || value === pendingText
    return {
      date: pending ? '持续追踪' : (event.updatedAt || '最新进展'),
      title: followUpLabels[key] || key,
      detail: pending ? pendingText : value,
      kind: 'track',
      pending,
    }
  })
  return [...eventNodes, ...trackNodes]
}
