<script setup>
import { computed, ref } from 'vue'
import { useSite } from '../site'
const { t, doc } = useSite()
defineProps({ compact: Boolean })
const against = ref(1)
const columns = [
  ['AgentNetFence', 'features/'],
  ['E2B', 'comparisons/e2b'],
  ['OpenSandbox', 'comparisons/opensandbox'],
  ['CubeSandbox', 'comparisons/cubesandbox']
]
// Summarize the main project's dated review. A missing verification is not a negative result.
const rows = computed(() => [
  [
    t('撤权时的存量 TCP', 'Open TCP connections'),
    t('含空闲连接，逐条复核', 'Rechecks even idle flows'),
    t('关闭时机未核实', 'Timing unverified'),
    t('旧连接可能保留', 'May stay open'),
    t('下次发包时复核', 'On next packet')
  ],
  [
    t('跨宿主恢复', 'Cross-host restore'),
    t('按新策略重新授权', 'Fresh authorization'),
    t('仅核实暂停前更新', 'Pre-pause update checked'),
    t('沿用快照策略', 'Snapshot policy'),
    t('仅核实更新后克隆', 'Post-update clone checked')
  ],
  [
    t('HTTPS 站名检查', 'HTTPS host checks'),
    t('逐请求，含 HTTP/2', 'Per request incl. HTTP/2'),
    t('常规白名单查 SNI', 'SNI for standard rules'),
    t('默认解密凭据站点', 'Credential sites by default'),
    'CubeEgress'
  ],
  [
    t('API 访问控制', 'API restrictions'),
    t('方法和路径', 'Method and path'),
    t('已核实按主机改写', 'Per-host rewrites verified'),
    t('已核实凭据范围', 'Credential scope verified'),
    t('方法和路径', 'Method and path')
  ],
  [t('凭据注入', 'Credential injection'), 'Bearer / API Key', 'Secret.fill', 'Vault', 'CubeEgress'],
  [
    t('响应正文密钥回显', 'Key echoes in responses'),
    t('文本、JSON、SSE', 'Text, JSON, SSE'),
    t('可能回传', 'May echo'),
    t('仅核实响应头脱敏', 'Header masking verified'),
    t('该用例可见回显', 'Echo in cited case')
  ]
])
</script>

<template>
  <div class="anf-compare" :class="{ compact }">
    <label class="compare-picker"
      >{{ t('对比方案', 'Compare with') }}
      <select v-model="against">
        <option v-for="([name], i) in columns.slice(1)" :key="name" :value="i + 1">{{ name }}</option>
      </select>
    </label>
    <table :aria-label="t('沙箱网络防护方案对比', 'Sandbox network controls')">
      <thead>
        <tr>
          <th scope="col">{{ t('能力', 'Capability') }}</th>
          <th
            v-for="([name, path], i) in columns"
            :key="name"
            scope="col"
            :class="{ focus: i === 0, peer: i === against }"
          >
            <a :href="doc(path)">{{ name }}</a>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row[0]">
          <th scope="row">{{ row[0] }}</th>
          <td v-for="(v, i) in row.slice(1)" :key="i" :class="{ focus: i === 0, peer: i === against }">
            {{ v }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.anf-compare {
  container-type: inline-size;
  margin: 28px 0;
  --edge: var(--vp-c-divider);
  --glow: var(--vp-c-brand-soft);
  --muted: var(--vp-c-text-2);
  --fg: var(--vp-c-text-1);
  --highlight: var(--vp-c-brand-1);
  --surface: var(--vp-c-bg-alt);
}
.compact {
  --edge: #243753;
  --glow: #102e57;
  --muted: #c0d1e9;
  --fg: #f2f7ff;
  --highlight: #91e4ff;
  --surface: #07142c;
}
.anf-compare table {
  display: table;
  border: 1px solid var(--edge);
  border-collapse: separate;
  border-spacing: 0;
  border-radius: 14px;
  overflow: hidden;
  width: 100%;
  table-layout: fixed;
  line-height: 1.6;
  margin: 0;
  text-align: left;
  background: var(--surface);
}
.anf-compare table tr {
  background: transparent;
}
.anf-compare :is(td, th) {
  font-size: clamp(13px, 1.39cqw, 16px);
  border: 0;
  padding: 16px clamp(8px, 1.55cqw, 23px);
  color: var(--muted);
  vertical-align: middle;
  background: transparent;
  overflow-wrap: anywhere;
}
.anf-compare th {
  font-weight: 600;
  color: var(--fg);
}
.anf-compare tbody :is(td, th) {
  border-top: 1px solid var(--edge);
}
.anf-compare table .focus {
  background: var(--glow);
  color: var(--highlight);
  font-weight: 600;
}
.anf-compare thead th a {
  color: inherit;
  text-decoration: none;
  font-weight: 650;
  letter-spacing: -0.03em;
}
.anf-compare thead th a:hover {
  text-decoration: underline;
}
.compare-picker {
  display: none;
}
@container (max-width: 764px) {
  .compare-picker {
    display: flex;
    align-items: center;
    gap: 1em;
    margin-bottom: 12px;
    color: var(--muted);
    font-size: 14px;
  }
  .anf-compare .compare-picker select {
    padding: 7px 12px;
    border-radius: 6px;
    color: var(--fg);
    background: var(--surface);
    border: 1px solid var(--edge);
    appearance: auto;
    cursor: pointer;
  }
  .anf-compare tr > :not(:first-child, .focus, .peer) {
    display: none;
  }
  .anf-compare tr > :first-child {
    width: 27%;
  }
  .anf-compare :is(td, th) {
    padding: 11px 7px;
  }
}
@container (max-width:390px) {
  .anf-compare :is(td, th) {
    font-size: 12px;
    padding: 10px 5px;
  }
  .anf-compare thead th a {
    font-size: clamp(10px, 3.1cqw, 12px);
  }
}
</style>
