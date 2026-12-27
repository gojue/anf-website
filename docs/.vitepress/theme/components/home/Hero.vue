<script setup>
import Icon from '../Icon.vue'
import Sandbox from '../animation/Sandbox.vue'
import { useSite } from '../site'
const emit = defineEmits(['watchVideo'])
const { t, en } = useSite()
const playing = defineModel({ type: Boolean })
</script>

<template>
  <div class="hero" id="anf-home">
    <Sandbox v-model="playing" />
    <h1 v-if="!en">
      <span>你的沙箱<span class="comma">，</span></span
      ><span>我来守护</span>
    </h1>
    <h1 v-else><span>Your sandbox,</span> <span>our watch.</span></h1>
    <p class="promise">
      {{
        t('让 AI Agent 安全调用 API，密钥留在宿主机。', 'Let agents call APIs. Keep keys on the host.')
      }}
    </p>
    <div class="hero-actions">
      <a class="primary" href="#anf-start">{{ t('快速开始', 'Quick start') }}<Icon name="external" /></a>
      <a href="#anf-architecture">{{ t('查看架构', 'How it works') }}</a>
      <!-- Keep VitePress from jumping straight to the anchor before the animation. -->
      <a class="vp-raw video-link" href="#anf-video" @click.exact.prevent="emit('watchVideo')">
        <Icon name="playCircle" />{{ t('观看视频', 'Watch video') }}
      </a>
    </div>
    <a class="explore" href="#anf-features"
      >{{ t('探索安全能力', 'Explore protection') }}<Icon name="down"
    /></a>
  </div>
</template>
