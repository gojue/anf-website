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
  sizing.observe(endpoint.value)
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
      ref="endpoint"
      :class="{ target: denied }"
      :aria-label="
        t(
          '管理后台 admin.example.test，模拟拦截请求',
          'Admin, admin.example.test. Simulate a blocked request'
        )
      "
      @click="request('admin')"
    >
      <span class="orbit">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3.5" width="18" height="7" rx="2.3" />
          <rect x="3" y="13.5" width="18" height="7" rx="2.3" />
          <path d="M6.7 7h1m-1 10h1m5.5-10h4m-4 10h4" />
        </svg>
      </span>
      <span class="site-info">
        <span class="site-heading"
          >{{ t('管理后台', 'Admin') }}
          <span class="verdict"><Icon name="cross" />{{ t('已拦截', 'Blocked') }}</span>
        </span>
        <span class="host">admin.example.test</span>
      </span>
    </button>
    <button
      type="button"
      class="remote docs"
      :class="{ target: !denied, lit }"
      :aria-label="
        t(
          '文档站 docs.example.test，模拟放行请求',
          'Docs, docs.example.test. Simulate an allowed request'
        )
      "
      @click="request('docs')"
    >
      <span class="orbit">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 2.5h8l5.5 5.4v11.6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2Z" />
          <path d="M13.5 3v4.2a1 1 0 0 0 1 1H19" />
          <path class="document-lines" pathLength="1" d="M8 11.5h7.7M8 15h7.7M8 18h4" />
        </svg>
      </span>
      <span class="site-info">
        <span class="site-heading"
          >{{ t('文档站', 'Docs') }}
          <span class="verdict"><Icon name="check" />{{ t('已放行', 'Allowed') }}</span>
        </span>
        <span class="host">docs.example.test</span>
      </span>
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
  --caption: #e2f1ff;
  --request: #8bdfff;
  --denied: #ffa59c;
  --received: #75f5d3;
  --ink: var(--request);
  --shadow: 0 1px 7px #001236, 0 1px 4px #001236;
  --panel: linear-gradient(117deg, #0a1936fa, #030c21ed);
  --border: #578bcd73;
  --doc-bg: linear-gradient(120deg, #023448f7, #00132bf5);
  --doc-border: #71f7ea;
  --icon: #a6dcff;
  --host: #b3c9e9;
}
:root:not(.dark) #anf .network-demo {
  --caption: #10326d;
  --request: #1256bf;
  --denied: #ad2143;
  --received: #005c57;
  --shadow: 0 1px 3px #fff;
  --panel: #f4fafff5;
  --border: #8fbae6;
  --doc-bg: #e4fffc;
  --doc-border: #168778;
  --icon: #2962b3;
  --host: #294e70;
}
#anf .network-demo:is([data-phase='blocked'], [data-phase='admin']) {
  --ink: var(--denied);
}
#anf .network-demo:is([data-phase='response'], [data-phase='done']) {
  --ink: var(--received);
}
#anf .network-demo .remote {
  --tone: var(--received);
  position: absolute;
  top: 55%;
  left: 82.15%;
  transform: translate(-50%, -50%);
  text-align: left;
  justify-content: flex-start;
  gap: clamp(10px, 1.1cqw, 20px);
  background: var(--panel);
  color: var(--title);
  border: 1px solid var(--border);
  border-radius: clamp(10px, 1.11cqw, 20px);
  padding: clamp(10px, 0.9cqw, 16px) clamp(12px, 1.11cqw, 20px);
  width: clamp(208px, 17cqw, 315px);
  font-size: clamp(14px, 1.11cqw, 20px);
  white-space: nowrap;
  box-shadow: 0 7px 24px #0017361a;
  transition:
    border-color 0.2s,
    box-shadow 0.2s,
    background 0.2s;
}
#anf .network-demo .admin {
  left: 17.85%;
  --tone: var(--denied);
}
#anf .site-info {
  display: grid;
  gap: 4px;
}
#anf .site-heading,
#anf .verdict {
  display: flex;
  align-items: center;
  gap: 0.8em;
  font-weight: 575;
}
#anf .verdict {
  gap: 4px;
  font-size: 0.83em;
  color: var(--tone);
  font-weight: 500;
}
#anf .host {
  font: clamp(11px, 0.903cqw, 17px) / 1.5 var(--fixed);
  color: var(--host);
}
#anf .orbit {
  width: 2.75em;
  height: 2.75em;
  display: grid;
  place-items: center;
  flex: none;
  border-radius: 0.7em;
  background: #589dfa1a;
  color: var(--icon);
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
#anf .remote.target {
  border-color: color-mix(in srgb, var(--ink) 60%, transparent);
  box-shadow: 0 0 30px color-mix(in srgb, var(--ink) 14%, transparent);
}
#anf .remote.target .orbit {
  color: var(--ink);
  background: color-mix(in srgb, var(--ink) 15%, transparent);
}
#anf .remote.lit {
  background: var(--doc-bg);
  border-color: var(--doc-border);
  box-shadow:
    0 0 0 4px #20f1db13,
    0 0 35px #09fadd28;
}
#anf .network-demo .remote:is(:hover, :focus-visible) {
  border-color: var(--tone);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--tone) 20%, transparent);
}
#anf .readout::before,
#anf .readout::after {
  content: '';
  width: 3cqw;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--ink));
  opacity: 0.52;
  margin: 0 5px;
}
#anf .readout::after {
  transform: rotate(180deg);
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
  top: 67.45%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  gap: 0.5em;
  font-size: clamp(13px, 1.11cqw, 21px);
  color: var(--caption);
  line-height: 1.2;
  font-weight: 550;
  letter-spacing: 0.02em;
  white-space: nowrap;
  text-shadow: var(--shadow);
}
#anf .readout :is(.mono, i) {
  color: var(--ink);
}
#anf .readout .mono {
  font-size: 0.94em;
  font-weight: 600;
}
#anf .network-demo .sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@container (max-width:919px) {
  #anf .network-demo .remote {
    width: clamp(167px, 22cqw, 191px);
    justify-content: center;
    left: 83%;
    padding-inline: 6px;
  }
  #anf .network-demo .admin {
    left: 17%;
  }
  #anf .orbit {
    display: none;
  }
}
@container (max-width:699px) {
  #anf .network-demo .remote {
    top: var(--sites-y);
    left: 73%;
    width: 44%;
    max-width: 234px;
    font-size: clamp(13px, 3.54cqw, 16px);
  }
  #anf .network-demo .admin {
    left: 27%;
  }
  #anf .network-demo .readout {
    top: calc(var(--sites-y) + 64px);
    font-size: clamp(13px, 3.5cqw, 16px);
  }
  #anf .host {
    font-size: clamp(11px, 3.05cqw, 13px);
  }
}
@container (min-width:500px) and (max-width:699px) {
  #anf .orbit {
    display: grid;
  }
}
@container (max-width:370px) {
  #anf .site-heading {
    gap: 6px;
  }
  #anf .host {
    letter-spacing: -0.035em;
  }
}

@media (prefers-reduced-motion: reduce) {
  #anf [data-phase='received'] .document-lines {
    animation: none;
  }
}
</style>
