import { defineConfig } from 'vitepress'
import { themeInit } from './appearance'
import { locales, zhSearch } from './config/locales'
import { writeEnglishRedirects } from './config/redirects'

const base = process.env.SITE_BASE || '/'
if (!/^\/(?:[a-zA-Z0-9._-]+\/)*$/.test(base)) throw new Error('Expected SITE_BASE=/ or /some-path/')

export default defineConfig({
  title: 'AgentNetFence',
  base,
  locales,
  lang: 'en-US',
  rewrites: (page) => page.replace(/^en\//, ''),
  buildEnd: writeEnglishRedirects,
  // The shared header provides one switch for docs and the custom homepage.
  appearance: false,
  lastUpdated: false,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: base + 'logo/agentnetfence-logo.svg' }],
    ['link', { rel: 'alternate icon', href: base + 'favicon.ico' }],
    ['link', { rel: 'apple-touch-icon', href: base + 'logo/agentnetfence-logo.png' }],
    ['meta', { name: 'color-scheme', content: 'dark light' }],
    ['script', { id: 'anf-theme' }, themeInit],
    ['meta', { property: 'og:site_name', content: 'AgentNetFence' }]
  ],
  themeConfig: {
    nav: [{ component: 'AnfMenu' }],
    logo: '/logo/agentnetfence-logo.svg',
    socialLinks: [{ icon: 'github', link: 'https://github.com/gojue/AgentNetFence' }],
    search: { provider: 'local', options: { locales: { zh: zhSearch }, detailedView: true } }
  },
  markdown: { image: { lazyLoading: true } }
})
