<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { makeStage } from './stage'
import { useSite } from '../site'
import Icon from '../Icon.vue'

const { t } = useSite()
const canvas = ref(null)
const playing = defineModel({ type: Boolean, default: true })
let dispose
onMounted(() => {
  const target = canvas.value
  const ctx = target.getContext('2d', { alpha: false })
  if (!ctx) return
  const stage = makeStage(() => document.createElement('canvas'), Math.random)
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let id,
    last,
    scale,
    width = 0,
    height = 0,
    elapsed = 0,
    visible = true
  const render = () => stage.render(ctx, width, height, elapsed, scale)
  const frame = (now) => {
    if (last === undefined || now - last >= 1000 / 45 - 1) {
      if (last !== undefined) elapsed += Math.min(0.09, (now - last) / 1000)
      last = now
      render()
    }
    id = requestAnimationFrame(frame)
  }
  function sync() {
    cancelAnimationFrame(id)
    last = undefined
    if (playing.value && visible && !document.hidden && width && height) {
      id = requestAnimationFrame(frame)
    }
  }
  function resize() {
    const rect = target.getBoundingClientRect()
    width = rect.width
    height = rect.height
    if (width && height) {
      scale = Math.min(2.5, Math.max(1.2, window.devicePixelRatio || 1), 2160 / width)
      target.width = Math.round(width * scale)
      target.height = Math.round(height * scale)
      render()
    }
    sync()
  }
  const preference = () => {
    playing.value = !motion.matches
  }
  preference()
  const unwatch = watch(playing, sync)
  const sizing = new ResizeObserver(resize)
  const visibility = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    sync()
  })
  sizing.observe(target)
  visibility.observe(target)
  document.addEventListener('visibilitychange', sync)
  motion.addEventListener('change', preference)
  resize()
  dispose = () => {
    unwatch()
    cancelAnimationFrame(id)
    sizing.disconnect()
    visibility.disconnect()
    document.removeEventListener('visibilitychange', sync)
    motion.removeEventListener('change', preference)
  }
})
onBeforeUnmount(() => dispose?.())
</script>

<template>
  <canvas
    ref="canvas"
    class="scene"
    role="img"
    :aria-label="
      t(
        '沙箱内的机器人左右转身，蓝色请求穿过边界，红色请求被拦截。',
        'A robot scans the sandbox. Blue requests pass through the boundary and red requests stop at the wall.'
      )
    "
  />
  <button
    type="button"
    class="motion"
    :aria-label="playing ? t('暂停动画', 'Pause animation') : t('播放动画', 'Play animation')"
    @click="playing = !playing"
  >
    <Icon :name="playing ? 'pause' : 'play'" />
  </button>
</template>
