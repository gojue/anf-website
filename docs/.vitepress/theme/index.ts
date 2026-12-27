import DefaultTheme from 'vitepress/theme'
import { inBrowser, useData, type Theme } from 'vitepress'
import { themeKey } from '../appearance'
import ComparisonTable from './components/comparison/ComparisonTable.vue'
import { onBeforeUnmount, watch } from 'vue'
import SiteMenus from './components/SiteMenus.vue'
import SiteLayout from './components/SiteLayout.vue'
import './styles/docs.css'
import './styles/navigation.css'
import './styles/sidebar.css'
import './styles/article.css'
import './styles/doc-tables.css'

export default {
  extends: DefaultTheme,
  Layout: SiteLayout,
  setup() {
    const { isDark } = useData()
    if (!inBrowser) {
      isDark.value = true
      return
    }
    const root = document.documentElement
    isDark.value = root.classList.contains('dark')
    const color = document.createElement('meta')
    color.name = 'theme-color'
    document.head.appendChild(color)
    watch(
      isDark,
      (dark) => {
        root.classList.toggle('dark', dark)
        color.content = getComputedStyle(root).getPropertyValue('--vp-c-bg').trim()
      },
      { immediate: true, flush: 'sync' }
    )
    function syncTheme(event: StorageEvent) {
      if (event.key === themeKey || event.key === null) isDark.value = event.newValue !== 'light'
    }
    window.addEventListener('storage', syncTheme)
    onBeforeUnmount(() => {
      window.removeEventListener('storage', syncTheme)
      color.remove()
    })
  },
  enhanceApp({ app }) {
    app.component('AnfMenu', SiteMenus)
    app.component('ComparisonTable', ComparisonTable)
  }
} satisfies Theme
