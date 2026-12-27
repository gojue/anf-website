<script setup>
import { computed, nextTick } from 'vue'
import { onContentUpdated, useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { useSite } from './site'
import HeaderControls from './HeaderControls.vue'
import Icon from './Icon.vue'

const { Layout } = DefaultTheme
const { t, doc } = useSite()
const { page, theme } = useData()
const section = computed(() => page.value.filePath.split('/')[1])
const group = computed(() =>
  theme.value.sidebar.find((item) =>
    (item.link ?? item.items?.[0]?.link)?.endsWith('/' + section.value + '/')
  )
)

// Scroll only the navigation pane when a deep link opens below the fold.
onContentUpdated(async () => {
  await nextTick()
  const pane = document.querySelector('.VPSidebar')
  const current = pane?.querySelector('.is-active > .item')
  if (!current) return
  const { top, bottom } = pane.getBoundingClientRect()
  const row = current.getBoundingClientRect()
  if (row.top < top || row.bottom > bottom) {
    pane.scrollTop += row.top - top - pane.clientHeight / 3
  }
})
</script>

<template>
  <Layout>
    <template #nav-bar-content-after><HeaderControls /></template>
    <template #doc-before>
      <nav
        class="doc-intro"
        :class="{ 'is-features': page.relativePath.endsWith('features/index.md') }"
        :aria-label="t('文档路径', 'Breadcrumb')"
      >
        <a :href="doc('guide/')"><Icon name="book" />{{ t('产品文档', 'Documentation') }}</a>
        <span class="vpi-chevron-right" aria-hidden="true"></span>
        <a :href="doc(section + '/')">{{ group?.text }}</a>
      </nav>
    </template>
    <template #aside-outline-after>
      <a
        class="doc-edit"
        :href="'https://github.com/gojue/anf-website/edit/master/docs/' + page.filePath"
        target="_blank"
        rel="noopener"
      >
        <span class="vpi-square-pen" aria-hidden="true"></span>
        {{ t('在 GitHub 上编辑此页', 'Edit this page on GitHub') }}
        <Icon name="external" />
      </a>
    </template>
  </Layout>
</template>
