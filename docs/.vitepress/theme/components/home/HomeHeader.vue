<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { withBase } from 'vitepress'
import Search from 'vitepress/dist/client/theme-default/components/VPNavBarSearch.vue'
import SiteMenus from '../SiteMenus.vue'
import HeaderControls from '../HeaderControls.vue'
import Icon from '../Icon.vue'
import { useSite, repository, logo } from '../site'

const { t } = useSite()
const scrolled = ref(false)
function onScroll() {
  scrolled.value = window.scrollY > 8
}
onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <header class="topline" :class="{ scrolled }">
    <div class="anf-bar">
      <a class="brand" href="#anf-home">
        <img class="mark" :src="withBase(logo)" alt="" width="32" height="32" />
        <span>AgentNetFence</span>
      </a>
      <nav :aria-label="t('网站主导航', 'Main navigation')">
        <SiteMenus home />
        <Search />
        <HeaderControls />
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
    </div>
  </header>
</template>
