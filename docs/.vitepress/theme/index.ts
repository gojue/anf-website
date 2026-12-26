import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import ComparisonTable from './components/comparison/ComparisonTable.vue'
import './styles/docs.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('ComparisonTable', ComparisonTable)
  }
} satisfies Theme
