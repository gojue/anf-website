import { nav } from './nav'
import { sidebar } from './sidebar'

export const locales = {
  root: {
    label: '简体中文',
    lang: 'zh-CN',
    description: 'AgentNetFence · 面向 AI Agent 沙箱的网络防火墙与凭据保护服务',
    themeConfig: {
      nav: nav(false),
      sidebar: sidebar(false),
      outline: { label: '本页目录', level: [2, 3] as [number, number] },
      docFooter: { prev: '上一篇', next: '下一篇' },
      langMenuLabel: '切换语言',
      sidebarMenuLabel: '目录',
      returnToTopLabel: '返回顶部',
      darkModeSwitchLabel: '外观',
      lightModeSwitchTitle: '浅色模式',
      darkModeSwitchTitle: '深色模式',
      skipToContentLabel: '跳到正文'
    }
  },
  en: {
    label: 'English',
    lang: 'en-US',
    link: '/en/',
    description: 'Host-side firewall and credential protection for AI agent sandboxes',
    themeConfig: { nav: nav(true), sidebar: sidebar(true) }
  }
}
export const zhSearch = {
  translations: {
    button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
    modal: {
      displayDetails: '显示详情',
      resetButtonTitle: '清除',
      backButtonTitle: '返回',
      noResultsText: '没有找到相关内容',
      footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' }
    }
  }
}
