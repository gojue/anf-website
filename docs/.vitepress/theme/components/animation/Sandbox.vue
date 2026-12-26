<script setup>
import { computed, ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useData } from 'vitepress'
import { makeStage, sceneLayout } from './stage'
import { useSite } from '../site'
import Icon from '../Icon.vue'

const { t } = useSite()
const { isDark } = useData()
const canvas = ref(null)
const endpoint = ref(null)
const playing = defineModel({ type: Boolean, default: true })
const phase = ref('docs')
const lit = ref(false)
const selected = ref(null)
const status = computed(
  () =>
    ({
      docs: [t('请求文档站', 'Requesting docs'), 'GET /', 'right'],
      admin: [t('请求管理后台', 'Requesting admin console'), 'GET /', 'left'],
      allowed: [t('策略放行', 'Allowed by policy'), '', 'shield'],
      blocked: [t('沙箱边界已拦截请求', 'Blocked at the sandbox boundary'), '', 'denied'],
      received: [t('文档站收到请求', 'Docs server received the request'), '', 'server'],
      response: [t('文档站返回数据', 'Receiving data'), '200 OK', 'left'],
      done: [t('已收到文档', 'Document received'), '200 OK', 'check']
    })[phase.value]
)
const denied = computed(() => phase.value === 'admin' || phase.value === 'blocked')
let dispose, selectSite
function request(site) {
  selectSite?.(site)
  selected.value = site
}

// Announce the outcome of a click once. The automatic loop stays silent.
const announcement = computed(() => {
  if (selected.value === 'docs' && ['response', 'done'].includes(phase.value)) {
    return t(
      '文档站允许访问，数据经沙箱边界返回。',
      'The docs server sends data back through the sandbox boundary.'
    )
  }
  if (selected.value === 'admin' && phase.value === 'blocked') {
    return t(
      '访问管理后台的请求在沙箱边界被拦截。',
      'The admin request is blocked before it leaves the sandbox.'
    )
  }
  return ''
})

onMounted(() => {
  const target = canvas.value
  const ctx = target.getContext('2d', { alpha: false })
  if (!ctx) return
  const stage = makeStage(() => document.createElement('canvas'))
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let id,
    last,
    scale,
    layout,
    elapsed = 0,
    visible = true

  function render() {
    if (!layout) return
    const p = stage.render(ctx, layout, elapsed, scale, !isDark.value)
    if (selected.value && p.target !== selected.value) selected.value = null
    phase.value = p.phase
    lit.value = p.lit
  }
  selectSite = (site) => {
    stage.trigger(elapsed, site, !playing.value)
    render()
  }
  function frame(now) {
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
    if (playing.value && visible && !document.hidden && layout) id = requestAnimationFrame(frame)
  }
  function resize() {
    const rect = target.getBoundingClientRect()
    const { width, height } = rect
    layout = undefined
    if (width && height) {
      scale = Math.min(2.5, Math.max(1.2, window.devicePixelRatio || 1), 2160 / width)
      target.width = Math.round(width * scale)
      target.height = Math.round(height * scale)
      layout = sceneLayout(rect, endpoint.value.getBoundingClientRect())
      render()
    }
    sync()
  }
  const preference = () => {
    playing.value = !motion.matches
    if (motion.matches) {
      stage.trigger(elapsed, denied.value ? 'admin' : 'docs', true)
      render()
    }
  }
  preference()
  const unwatch = watch(playing, sync)
  // Keep the current request and pose, even if the animation clock is paused.
  const unwatchTheme = watch(isDark, render)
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
    unwatchTheme()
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
        'AI Agent 从文档站接收数据，访问管理后台的请求在沙箱边界被拦截。',
        'The AI agent receives data from the docs server. Requests to the admin console stop at the sandbox boundary.'
      )
    "
  />
  <div class="network-demo" :data-phase="phase">
    <button
      type="button"
      class="remote admin"
      :class="{ target: denied }"
      :aria-label="t('演示请求管理后台 admin.example.test', 'Simulate a request to admin.example.test')"
      @click="request('admin')"
    >
      <span class="orbit" ref="endpoint">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3.5" width="18" height="7" rx="2.3" />
          <rect x="3" y="13.5" width="18" height="7" rx="2.3" />
          <path d="M6.7 7h1m-1 10h1m5.5-10h4m-4 10h4" />
        </svg>
      </span>
      <span class="host">admin.example.test</span>
    </button>
    <button
      type="button"
      class="remote docs"
      :class="{ target: !denied, lit }"
      :aria-label="t('演示请求文档站 docs.example.test', 'Simulate a request to docs.example.test')"
      @click="request('docs')"
    >
      <span class="orbit">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 2.5h8l5.5 5.4v11.6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2Z" />
          <path d="M13.5 3v4.2a1 1 0 0 0 1 1H19" />
          <path class="document-lines" pathLength="1" d="M8 11.5h7.7M8 15h7.7M8 18h4" />
        </svg>
      </span>
      <span class="host">docs.example.test</span>
    </button>
    <div class="readout">
      <Icon :name="status[2]" /><span>{{ status[0] }}</span
      ><span v-if="status[1]" class="mono">{{ status[1] }}</span>
    </div>
    <span class="sr-only" role="status">{{ announcement }}</span>
  </div>
  <button
    type="button"
    class="motion"
    :aria-label="playing ? t('暂停动画', 'Pause animation') : t('播放动画', 'Play animation')"
    @click="playing = !playing"
  >
    <Icon :name="playing ? 'pause' : 'play'" />
  </button>
</template>

<style scoped>
#anf .network-demo {
  --orb: clamp(36px, 5.65cqw, 82px);
  --inset: 15.8%;
  --ink: var(--request);
  --request: #61ddff;
  --denied: #ff7487;
  --received: #61ffe6;
}
#anf .network-demo:is([data-phase='blocked'], [data-phase='admin']) {
  --ink: var(--denied);
}
#anf .network-demo:is([data-phase='response'], [data-phase='done']) {
  --ink: var(--received);
}
#anf .network-demo .remote {
  position: absolute;
  top: calc(57.1% - var(--orb) / 2);
  left: var(--inset);
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  border-radius: 8px;
  gap: clamp(8px, 1.1cqw, 20px);
  color: #a3c2ec;
  white-space: nowrap;
  font-size: clamp(12px, 1.49cqw, 25px);
}
#anf .network-demo .docs {
  left: calc(100% - var(--inset));
}
#anf .orbit {
  display: grid;
  place-items: center;
  width: var(--orb);
  height: var(--orb);
  border-radius: 50%;
  border: 1px solid #426296;
  color: #a4bae1;
  background: linear-gradient(155deg, #102751, #020c25);
  box-shadow:
    0 0 0 5px #3a75d41a,
    inset 0 0 14px #337cf424;
}
#anf .remote .orbit svg {
  width: 54%;
  height: 54%;
  stroke: currentColor;
  stroke-width: 1.65;
  fill: none;
  stroke-linejoin: round;
  stroke-linecap: round;
}
#anf .remote .host {
  letter-spacing: -0.02em;
  text-shadow: 0 1px 5px #00153d;
}
#anf .remote.target .host {
  color: #e3f4ff;
}
#anf .remote:is(:hover, :focus-visible) .host {
  text-decoration: underline;
  text-underline-offset: 4px;
}
#anf .remote.lit .orbit {
  color: #d6fffc;
  border-color: #73fffb;
  background: linear-gradient(160deg, #025c99, #042653);
  box-shadow:
    0 0 0 5px #67dfff21,
    0 0 26px #24d6ff69,
    inset 0 0 12px #32dbff50;
}
#anf [data-phase='received'] .document-lines {
  stroke-dasharray: 1;
  animation: anf-doc-fill 0.6s ease-out;
}
@keyframes anf-doc-fill {
  from {
    stroke-dashoffset: 0.92;
  }
  to {
    stroke-dashoffset: 0;
  }
}
#anf .paused .document-lines {
  animation-play-state: paused;
}
#anf .network-demo .readout {
  position: absolute;
  left: 50%;
  top: 74.5%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  gap: 0.5em;
  font-size: clamp(11px, 1.15cqw, 22px);
  line-height: 1.2;
  font-weight: 550;
  letter-spacing: 0.02em;
  white-space: nowrap;
  text-shadow: 0 1px 4px #001941;
}
#anf .readout :is(.mono, i) {
  color: var(--ink);
}
#anf .readout .mono {
  font-size: 0.94em;
  font-weight: 600;
}
html:not(.dark) #anf .network-demo {
  --request: #0651af;
  --denied: #b21b40;
  --received: #006759;
}
html:not(.dark) #anf .network-demo .readout,
html:not(.dark) #anf .remote .host {
  color: #304e77;
  text-shadow: 0 1px 4px #fff;
}
html:not(.dark) #anf .remote.target .host {
  color: #103872;
}
html:not(.dark) #anf .orbit {
  color: #37649e;
  border-color: #95b8e7;
  background: linear-gradient(155deg, #fff, #e1eeff);
  box-shadow:
    0 0 0 5px #4076ca12,
    0 6px 18px #3662b61f;
}
html:not(.dark) #anf .remote.lit .orbit {
  color: #fff;
  border-color: #41d3e4;
  background: linear-gradient(155deg, #008aaf, #0755bc);
  box-shadow:
    0 0 0 5px #16c4d523,
    0 6px 20px #0081ca4a;
}
#anf .network-demo .sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@container (max-width:699px) {
  #anf .network-demo {
    --orb: clamp(29px, 8.4cqw, 46px);
  }
  #anf .network-demo .remote {
    top: calc(61.5% - var(--orb) / 2);
    gap: 1.5cqw;
    font-size: clamp(11px, 2.8cqw, 16px);
    left: max(16.2%, 60px);
  }
  #anf .network-demo .docs {
    left: calc(100% - max(16.2%, 60px));
  }
  #anf .admin .orbit {
    transform: translateX(min(-2.7cqw, 13.5cqw - 60px));
  }
  #anf .docs .orbit {
    transform: translateX(max(2.7cqw, 60px - 13.5cqw));
  }
  #anf .network-demo .readout {
    top: 73.45%;
    font-size: clamp(11px, 3.2cqw, 17px);
  }
}
@media (prefers-reduced-motion: reduce) {
  #anf [data-phase='received'] .document-lines {
    animation: none;
  }
}
</style>
