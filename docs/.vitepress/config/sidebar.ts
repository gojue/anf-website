import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import type { DefaultTheme } from 'vitepress'

// Keep editorial order stable and pick up new articles from their H1.
const groups = [
  ['guide', '入门指南', 'Get started', 'index quick-start installation requirements'],
  ['scenarios', '应用场景', 'Use cases', 'index domains dependencies model multi-service tenants'],
  [
    'features',
    '核心功能',
    'Features',
    'index network-policy domain api-policy credentials secret-protection streaming protocols isolation revocation lifecycle exits inbound audit'
  ],
  ['architecture', '技术架构', 'Architecture', 'index traffic identity control-plane recovery'],
  [
    'comparisons',
    '方案对比',
    'Compare',
    'index e2b opensandbox cubesandbox traditional selection methodology'
  ],
  [
    'deployment',
    '部署与接入',
    'Deployment',
    'index local firecracker issuer policy-server data-plane scheduler checklist'
  ],
  ['operations', '运行维护', 'Operations', 'index rollout audit troubleshooting'],
  ['reference', '参考手册', 'Reference', 'index cli configuration api'],
  ['verification', '实验与验证', 'Validation', 'index network credentials recovery performance'],
  ['faq', '常见问题', 'FAQ', 'index'],
  ['community', '开源社区', 'Community', 'index']
]

export function sidebar(en: boolean): DefaultTheme.SidebarItem[] {
  const prefix = en ? '/' : '/zh/'
  return groups.map(([section, zh, english, order]) => {
    const dir = resolve('docs', en ? 'en' : 'zh', section)
    const base = prefix + section + '/'
    const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md')) : []
    const pages = [...new Set([...order.split(' ').map((name) => name + '.md'), ...files.sort()])]
    const items = pages
      .filter((f) => files.includes(f))
      .map((file) => {
        const heading = readFileSync(resolve(dir, file), 'utf8').match(/^# (.+)$/m)?.[1]
        if (!heading) throw new Error('Missing article title in ' + dir + '/' + file)
        return {
          text: heading.replace(/[`*]/g, ''),
          link: file === 'index.md' ? base : base + file.slice(0, -3)
        }
      })
    const text = en ? english : zh
    return items.length <= 1 ? { text, link: base } : { text, collapsed: section !== 'guide', items }
  })
}
