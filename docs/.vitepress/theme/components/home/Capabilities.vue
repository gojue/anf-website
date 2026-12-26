<script setup>
import { withBase } from 'vitepress'
import Icon from '../Icon.vue'
import { useSite } from '../site'
const { t, doc, en } = useSite()
const cards = [
  [
    'identity',
    '每次运行独立授权',
    'Per-run authorization',
    '即使两个沙箱的 IP 和 MAC 完全相同，宿主也能根据每次运行的身份与独占入口分别授权。未授权的访问默认拒绝。',
    'Two sandboxes can share the same IP and MAC. The host identifies each run by its own network entry point and denies access by default.',
    '网络与 API 规则',
    'Network and API rules',
    'features/network-policy'
  ],
  [
    'vault',
    '密钥留在宿主机',
    'Keys stay on the host',
    '宿主核对站点、方法和路径，验证上游 HTTPS 证书后才注入凭据。返回的 JSON、文本和 SSE 事件也会检查密钥回显。',
    'The host checks the site, method, path and upstream certificate before adding credentials. It inspects JSON, text and SSE events for echoed keys.',
    '凭据如何注入',
    'Credential injection',
    'features/credentials'
  ],
  [
    'revoke',
    '撤权时复查已有连接',
    'Recheck open connections',
    '权限变更后，宿主逐条检查受影响的连接，关闭已失去授权或无法确认权限的连接。沙箱换机恢复时，按最新策略重新授权。',
    'After a policy change, the host closes connections that lose permission or cannot be verified. A restored sandbox gets a fresh authorization on its new host.',
    '运行与撤权机制',
    'Revocation details',
    'features/revocation'
  ]
]
</script>

<template>
  <section class="block capability" id="anf-features">
    <div class="column">
      <div class="eyebrow">01 <span /> {{ t('安全能力', 'Protection') }}</div>
      <h2 v-if="!en">即使沙箱内有 root 权限，<br class="narrow" /><em>出站访问仍受控</em></h2>
      <h2 v-else>Root inside the sandbox. <em>Policy on the host.</em></h2>
      <p class="lead">
        {{
          t(
            '策略由可信的 Linux 宿主执行。无需修改 Firecracker，应用也无需配置代理地址。',
            'The trusted Linux host enforces policy without changes to Firecracker or application proxy settings.'
          )
        }}
      </p>
      <div class="features">
        <article v-for="card in cards" :key="card[0]">
          <div class="art">
            <img :src="withBase('/images/' + card[0] + '.svg')" loading="lazy" alt="" />
          </div>
          <h3>{{ t(card[1], card[2]) }}</h3>
          <p>{{ t(card[3], card[4]) }}</p>
          <a class="more" :href="doc(card[7])">{{ t(card[5], card[6]) }}<Icon name="right" /></a>
        </article>
      </div>
    </div>
  </section>
</template>
