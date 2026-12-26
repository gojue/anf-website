<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { useSite } from '../site'

const { en } = useSite()
const videos = {
  en: {
    id: 'cZdipZIJRyibrKteKwLlXCY1puvCg00LcexvcbOfURZU',
    title: 'Meet AgentNetFence',
    duration: '04:10'
  },
  zh: {
    id: '8GrQ3Nu1fajeJDTwx01UdFKYdLmG6lkD6Y1iqP1zFmJY',
    title: 'AgentNetFence 项目介绍',
    duration: '04:10'
  }
}
const video = computed(() => (en.value ? videos.en : videos.zh))

const section = ref(null)
const frame = ref(null)
const origin = 'https://player.mux.com'
let request

// Mux embeds speak the Player.js protocol. The iframe may still be lazy-loading
// when the shortcut is clicked, or it may already have been played and paused.
function send(method, value) {
  const message = { context: 'player.js', version: '0.0.11', method, value }
  frame.value.contentWindow.postMessage(JSON.stringify(message), origin)
}

function play() {
  request?.abort()
  const controller = new AbortController()
  request = controller
  const { signal } = controller
  const cancel = () => controller.abort()
  for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'popstate']) {
    window.addEventListener(event, cancel, { passive: true, signal })
  }

  let ready = false
  let arrived = false
  function start() {
    if (!ready || !arrived) return
    cancel()
    frame.value.focus({ preventScroll: true })
    send('play')
  }
  function onMessage(event) {
    if (event.origin !== origin || event.source !== frame.value.contentWindow) return
    let data = event.data
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data)
      } catch {
        return
      }
    }
    if (data?.context !== 'player.js' || data.event !== 'ready') return
    ready = true
    start()
  }
  window.addEventListener('message', onMessage, { signal })
  const askReady = () => send('addEventListener', 'ready')
  frame.value.addEventListener('load', askReady, { signal, once: true })
  frame.value.loading = 'eager'
  askReady()

  scrollToVideo(signal, () => {
    arrived = true
    start()
  })
}

function scrollToVideo(signal, onArrival) {
  const from = window.scrollY
  const rect = section.value.getBoundingClientRect()
  const nav = parseFloat(getComputedStyle(section.value).scrollMarginTop) || 0
  const space = window.innerHeight - nav - rect.height
  // Center the whole section when it fits. On short screens keep the controls in view.
  const distance = rect.top - nav - (space > 0 ? space / 2 : space - 8)
  const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1500
  const begin = performance.now()
  function step() {
    if (signal.aborted) return
    const t = duration ? Math.min(1, (performance.now() - begin) / duration) : 1
    window.scrollTo(0, from + distance * t * t * (3 - 2 * t))
    if (t < 1) {
      requestAnimationFrame(step)
      return
    }
    const hash = '#' + section.value.id
    if (location.hash !== hash) {
      const oldURL = location.href
      history.pushState({}, '', hash)
      window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL, newURL: location.href }))
    }
    onArrival()
  }
  step()
}

defineExpose({ play })
onBeforeUnmount(() => request?.abort())
</script>

<template>
  <section ref="section" id="anf-video" class="project-video" aria-labelledby="anf-video-title">
    <div class="between">
      <h3 id="anf-video-title">{{ video.title }}</h3>
      <span class="mono">{{ video.duration }}</span>
    </div>
    <iframe
      ref="frame"
      :key="video.id"
      :src="origin + '/' + video.id + '?title=0'"
      :title="video.title"
      loading="lazy"
      allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
      allowfullscreen
    ></iframe>
  </section>
</template>

<style scoped>
#anf .project-video {
  --gutter: 36px;
  /* Leave the sticky header, a title row and two 16px margins outside the player. */
  --available-height: calc(100svh - var(--vp-nav-height) - 84px);
  max-width: clamp(360px, var(--available-height) * 16 / 9 + 2 * var(--gutter), 1320px);
  margin: clamp(48px, 6cqw, 76px) auto 0;
  padding-inline: var(--gutter);
}
#anf .project-video .between {
  align-items: baseline;
  margin-bottom: 20px;
}
.project-video .mono {
  color: var(--body);
  font-size: 13px;
}
.project-video iframe {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  border: 0;
  border-radius: 8px;
  background: var(--paper);
}
@media (max-width: 760px) {
  #anf .project-video {
    --gutter: 24px;
  }
  #anf .project-video .between {
    margin-bottom: 16px;
  }
}
</style>
