// 从原视频文件直链自动截取第一帧（封面图）。
// 用法：抖音事件若无法提供已核实的封面图直链，但能提供视频文件直链（videoFileUrl），
// 前端在 <video> 加载到首帧后用 canvas 截图，作为事件展示图。
// 跨域视频需服务端允许 CORS，否则 canvas.toDataURL 会抛错，此时返回空串由调用方回退示意图。

const HTTP_URL = /^https?:\/\/\S+$/i

// 等待视频加载到可截帧状态，返回由 canvas 生成的图片 dataURL；失败返回空串。
export function captureFirstFrame(videoUrl, { seekTime = 0.1, timeout = 8000 } = {}) {
  return new Promise((resolve) => {
    const url = typeof videoUrl === 'string' ? videoUrl.trim() : ''
    if (!HTTP_URL.test(url)) return resolve('')

    const video = document.createElement('video')
    video.crossOrigin = 'anonymous'
    video.muted = true
    video.playsInline = true
    video.preload = 'auto'
    let settled = false
    const finish = (value) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      video.removeAttribute('src')
      video.load()
      resolve(value)
    }
    const timer = setTimeout(() => finish(''), timeout)

    video.addEventListener('error', () => finish(''), { once: true })
    video.addEventListener('loadeddata', () => {
      try {
        video.currentTime = Math.min(seekTime, Math.max(0, video.duration - 0.01))
      } catch {
        finish('')
      }
    }, { once: true })
    video.addEventListener('seeked', () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = video.videoWidth || 0
        canvas.height = video.videoHeight || 0
        if (!canvas.width || !canvas.height) return finish('')
        canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height)
        finish(canvas.toDataURL('image/jpeg', 0.85))
      } catch {
        finish('')
      }
    }, { once: true })

    video.src = url
  })
}
