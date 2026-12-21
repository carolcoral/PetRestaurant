<script setup>
import { computed, ref, watch } from 'vue'
import { captureFirstFrame } from '../utils/videoFrame.js'

const props = defineProps({
  images: { type: Array, default: () => [] },
})

const imagesList = computed(() => props.images || [])
const activeIndex = ref(0)
const active = computed(() => imagesList.value[activeIndex.value] || imagesList.value[0])
const failed = ref({})
// 需要从原视频自动截取首帧的图片：src 落地后由 canvas 截图替换
const frameImages = ref({})

watch(() => props.images, () => {
  activeIndex.value = 0
  failed.value = {}
  frameImages.value = {}
  imagesList.value.forEach((img, i) => {
    if (img?.videoFileUrl && !frameImages.value[i]) {
      captureFirstFrame(img.videoFileUrl).then((dataUrl) => {
        if (dataUrl) frameImages.value = { ...frameImages.value, [i]: dataUrl }
        else failed.value = { ...failed.value, [i]: true }
      })
    }
  })
}, { immediate: true })

function displayedUrl(img, index) {
  return frameImages.value[index] || img?.url
}

function onError(index) {
  failed.value = { ...failed.value, [index]: true }
}
</script>

<template>
  <figure v-if="active" class="event-gallery">
    <div class="gallery-frame">
      <img
        v-if="!failed[activeIndex]"
        :src="displayedUrl(active, activeIndex)"
        :alt="active.alt || '事件图片'"
        loading="lazy"
        @error="onError(activeIndex)"
      />
      <div v-else class="gallery-fallback">
        <span>图片加载失败</span>
        <a
          v-if="active.sourceUrl"
          :href="active.sourceUrl"
          target="_blank"
          rel="noopener noreferrer"
        >到来源查看 <span aria-hidden="true">↗</span></a>
      </div>
      <span v-if="active.placeholder" class="gallery-placeholder-tag">示意图</span>
    </div>
    <figcaption class="gallery-caption">
      <span>
        {{ active.caption || active.alt }}
        <a
          v-if="active.sourceUrl && !active.placeholder"
          class="gallery-source-link"
          :href="active.sourceUrl"
          target="_blank"
          rel="noopener noreferrer"
        >查看来源 <span aria-hidden="true">↗</span></a>
      </span>
      <span v-if="imagesList.length > 1" class="gallery-count">{{ activeIndex + 1 }} / {{ imagesList.length }}</span>
    </figcaption>
    <div v-if="imagesList.length > 1" class="gallery-thumbs">
      <button
        v-for="(img, i) in imagesList"
        :key="i"
        type="button"
        class="gallery-thumb"
        :class="{ active: i === activeIndex, failed: failed[i] }"
        :aria-label="`查看第 ${i + 1} 张图片`"
        @click="activeIndex = i"
      >
        <img v-if="!failed[i]" :src="displayedUrl(img, i)" :alt="img.alt || '事件图片缩略图'" loading="lazy" @error="onError(i)" />
        <span v-else class="gallery-thumb-failed">图片加载失败</span>
      </button>
    </div>
  </figure>
</template>
