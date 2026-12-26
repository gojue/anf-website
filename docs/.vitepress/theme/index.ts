import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import ComparisonTable from './components/comparison/ComparisonTable.vue'
import { h } from 'vue'
import SiteMenus from './components/SiteMenus.vue'
import LanguageLink from './components/LanguageLink.vue'
import './styles/docs.css'
import './styles/navigation.css'

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, { 'nav-bar-content-after': () => h(LanguageLink) }),
  enhanceApp({ app }) {
    app.component('AnfMenu', SiteMenus)
    app.component('ComparisonTable', ComparisonTable)
  }
} satisfies Theme
