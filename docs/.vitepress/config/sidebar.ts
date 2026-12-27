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

// Short navigation labels leave the page title and previous/next links intact.
const labels: Record<string, [string, string]> = {
  'scenarios/domains': ['文档站与管理后台', 'Docs and admin sites'],
  'scenarios/dependencies': ['下载依赖', 'Dependency downloads'],
  'scenarios/model': ['调用模型', 'Model access'],
  'scenarios/multi-service': ['从 Issue 创建工单', 'From issue to ticket'],
  'scenarios/tenants': ['跨租户复用镜像', 'Image reuse'],
  'features/network-policy': ['网络策略', 'Network policy'],
  'features/domain': ['域名与 DNS', 'Domains and DNS'],
  'features/api-policy': ['API 权限', 'API permissions'],
  'features/credentials': ['凭据注入', 'Credential injection'],
  'features/secret-protection': ['密钥回显防护', 'Secret protection'],
  'features/streaming': ['SSE 流式响应检查', 'SSE inspection'],
  'features/isolation': ['运行隔离', 'Run isolation'],
  'features/revocation': ['动态撤权', 'Access revocation'],
  'features/lifecycle': ['暂停、恢复与退役', 'Run lifecycle'],
  'features/exits': ['固定出口', 'Fixed egress'],
  'features/inbound': ['入站发布', 'Inbound publishing'],
  'features/audit': ['请求审计', 'Request audit'],
  'architecture/index': ['架构概览', 'Architecture overview'],
  'architecture/traffic': ['请求转发路径', 'Request flow'],
  'architecture/identity': ['沙箱身份识别', 'Sandbox identity'],
  'architecture/control-plane': ['策略控制面', 'Policy control plane'],
  'architecture/recovery': ['跨宿主恢复', 'Cross-host recovery'],
  'comparisons/index': ['方案对比总览', 'Comparison overview'],
  'comparisons/e2b': ['E2B', 'E2B'],
  'comparisons/opensandbox': ['OpenSandbox', 'OpenSandbox'],
  'comparisons/cubesandbox': ['CubeSandbox', 'CubeSandbox'],
  'comparisons/traditional': ['传统防火墙', 'Traditional firewalls'],
  'comparisons/selection': ['选型清单', 'Selection checklist'],
  'comparisons/methodology': ['对比依据', 'Methodology'],
  'deployment/issuer': ['HTTPS 检查与信任', 'HTTPS inspection'],
  'deployment/scheduler': ['调度器与 Worker', 'Scheduler and worker'],
  'verification/credentials': ['凭据注入与回显验证', 'Credential tests'],
  'verification/network': ['域名判定与连接撤权', 'Domains and revocation'],
  'verification/performance': ['满载撤权与性能评估', 'Performance under load'],
  'verification/recovery': ['跨宿主恢复时的授权', 'Migration and access']
}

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
        const title = heading.replace(/\s*\{#[^}]+\}$/, '').replace(/[`*]/g, '')
        const compact = labels[section + '/' + file.slice(0, -3)]?.[en ? 1 : 0]
        return {
          text: compact ?? title,
          docFooterText: compact ? title : undefined,
          link: file === 'index.md' ? base : base + file.slice(0, -3)
        }
      })
    const text = en ? english : zh
    return items.length <= 1 ? { text, link: base } : { text, collapsed: true, items }
  })
}
