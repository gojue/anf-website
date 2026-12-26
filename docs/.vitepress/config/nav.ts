import type { DefaultTheme } from 'vitepress'

export function nav(en: boolean): DefaultTheme.NavItem[] {
  const root = en ? '/en/' : '/'
  return [
    { text: en ? 'Features' : '功能', link: root + 'features/' },
    { text: en ? 'Architecture' : '架构', link: root + 'architecture/' },
    { text: en ? 'Compare' : '方案对比', link: root + 'comparisons/' },
    {
      text: en ? 'Docs' : '文档',
      items: [
        { text: en ? 'Quick start' : '快速开始', link: root + 'guide/quick-start' },
        { text: en ? 'Use cases' : '应用场景', link: root + 'scenarios/' },
        { text: en ? 'Deployment' : '部署与接入', link: root + 'deployment/' },
        { text: en ? 'Operations' : '运行维护', link: root + 'operations/' },
        { text: en ? 'CLI & API' : 'CLI 与 API', link: root + 'reference/' },
        { text: en ? 'Validation' : '实验与验证', link: root + 'verification/' },
        { text: en ? 'FAQ' : '常见问题', link: root + 'faq/' },
        { text: en ? 'Community' : '开源社区', link: root + 'community/' }
      ]
    }
  ]
}
