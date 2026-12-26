// The first item opens the section overview. Two homepage titles have an in-page shortcut.
export function navigation(english: boolean) {
  const root = english ? '/' : '/zh/'
  const t = (zh: string, en: string) => (english ? en : zh)
  const page = (path: string, zh: string, en: string) => ({
    text: t(zh, en),
    link: root + path
  })
  return [
    {
      id: 'features',
      text: t('功能', 'Features'),
      anchor: '#anf-features',
      items: [
        page('features/', '功能概览', 'All features'),
        page('features/network-policy', '出站网络策略', 'Outbound policy'),
        page('features/domain', '域名白名单与 DNS', 'Domain allowlists & DNS'),
        page('features/api-policy', 'API 访问控制', 'API access control'),
        page('features/credentials', '凭据注入', 'Credential injection'),
        page('features/secret-protection', '密钥回显防护', 'Secret protection'),
        page('features/revocation', '撤权与存量连接', 'Revoking access')
      ]
    },
    {
      id: 'architecture',
      text: t('架构', 'Architecture'),
      anchor: '#anf-architecture',
      items: [
        page('architecture/', '架构概览', 'Architecture overview'),
        page('architecture/traffic', '请求转发路径', 'Request flow'),
        page('architecture/identity', '沙箱身份识别', 'Sandbox identity'),
        page('architecture/control-plane', '策略控制面', 'Policy control plane'),
        page('architecture/recovery', '跨宿主恢复', 'Cross-host recovery')
      ]
    },
    {
      id: 'comparisons',
      text: t('方案对比', 'Compare'),
      items: [
        page('comparisons/', '方案对比总览', 'Comparison overview'),
        page('comparisons/e2b', 'E2B', 'E2B'),
        page('comparisons/opensandbox', 'OpenSandbox', 'OpenSandbox'),
        page('comparisons/cubesandbox', 'CubeSandbox', 'CubeSandbox'),
        page('comparisons/traditional', '传统防火墙', 'Traditional firewalls'),
        page('comparisons/selection', '选型清单', 'Selection checklist'),
        page('comparisons/methodology', '对比依据', 'Methodology')
      ]
    },
    {
      id: 'guide',
      text: t('文档', 'Docs'),
      items: [
        page('guide/', '入门指南', 'Getting started'),
        page('guide/quick-start', '快速开始', 'Quick start'),
        page('scenarios/', '应用场景', 'Use cases'),
        page('deployment/', '部署与接入', 'Deployment'),
        page('operations/', '运行维护', 'Operations'),
        page('reference/', 'CLI 与 API', 'CLI & API'),
        page('verification/', '实验与验证', 'Validation'),
        page('faq/', '常见问题', 'FAQ'),
        page('community/', '开源社区', 'Community')
      ]
    }
  ]
}
