// 图片直链识别。供前端取图、数据校验与单测共享，避免标准漂移。
// 兼容两类地址：
// 1) 常规直链： /photo.png   /photo.png?x=1   /photo.png#frag
// 2) 扩展名后追加路径段（观察者网等）：/xxx.png/newscontent
//    这类 url 本身返回 image/*，不能因后缀是 /newscontent 漏判为图片。
//    也不能因此把普通报道链接误判为图片——只有路径中含图片扩展名才算。
export const IMAGE_EXT = /\.(jpe?g|png|gif|webp|avif|bmp|svg)(?=[\/?#]|$)/i

const clean = (value) => (typeof value === 'string' ? value.trim() : '')

export function isImageUrl(value) {
  return IMAGE_EXT.test(clean(value))
}
