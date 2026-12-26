<script setup>
import { withBase } from 'vitepress'
import Search from 'vitepress/dist/client/theme-default/components/VPNavBarSearch.vue'
import Icon from '../Icon.vue'
import Sandbox from '../animation/Sandbox.vue'
import { useSite, repository, logo } from '../site'
const { t, doc, en } = useSite()
const playing = defineModel({ type: Boolean })
</script>

<template>
  <div class="hero" id="anf-home">
    <Sandbox v-model="playing" />
    <header class="topline">
      <a class="brand" href="#anf-home">
        <img class="mark" :src="withBase(logo)" alt="" width="32" height="32" />
        <span>AgentNetFence</span>
      </a>
      <nav :aria-label="t('网站主导航', 'Main navigation')">
        <a href="#anf-features">{{ t('功能', 'Features') }}</a>
        <a href="#anf-architecture">{{ t('架构', 'Architecture') }}</a>
        <a :href="doc('comparisons/')">{{ t('方案对比', 'Compare') }}</a>
        <a :href="doc('guide/')">{{ t('文档', 'Docs') }}</a>
        <Search />
        <a
          class="lang"
          :href="withBase(en ? '/' : '/en/')"
          :hreflang="en ? 'zh-CN' : 'en'"
          :aria-label="t('English', '简体中文')"
          >{{ t('EN', '中文') }}</a
        >
        <a
          class="github"
          :href="repository"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub"
        >
          <Icon name="git" /><span>GitHub</span><Icon name="external" />
        </a>
      </nav>
    </header>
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
    </div>
  </div>
</template>
