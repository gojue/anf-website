<script setup>
import { computed, onMounted, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { useSite } from './site'

const { page, hash } = useData()
const { t, en } = useSite()
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
})
const alternate = computed(() => {
  const path = page.value.isNotFound
    ? ''
    : page.value.relativePath
        .replace(/^en\//, '')
        .replace(/(^|\/)index\.md$/, '$1')
        .replace(/\.md$/, '.html')
  // Homepage section IDs match in both locales. Translated article headings can differ.
  const anchor = mounted.value && !path && hash.value.startsWith('#anf-') ? hash.value : ''
  return withBase((en.value ? '/' : '/en/') + path + anchor)
})
</script>

<template>
  <a
    class="lang"
    :href="alternate"
    :hreflang="en ? 'zh-CN' : 'en'"
    :aria-label="t('切换到英文 · English', 'Switch to Chinese · 简体中文')"
    :title="t('切换到英文', 'Switch to Chinese')"
    >文/A</a
  >
</template>
