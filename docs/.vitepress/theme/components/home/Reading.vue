<script setup>
import { computed, ref } from 'vue'
import Icon from '../Icon.vue'
import { useSite } from '../site'
import Command from './Command.vue'
import ProjectVideo from './ProjectVideo.vue'
import zh from './reading.zh.json'
import english from './reading.en.json'

const { t, doc, en } = useSite()
const selected = ref(1)
const articles = computed(() => (en.value ? english : zh))
const groups = computed(() => [
  { title: t('上手指南', 'Get started'), items: [0, 1] },
  { title: t('安全策略', 'Policy'), items: [2, 3, 4] },
  { title: t('部署与运维', 'Operations'), items: [5, 6, 7] }
])
const current = computed(() => articles.value[selected.value])
const next = computed(() => (selected.value + 1) % articles.value.length)
function goNext() {
  selected.value = next.value
  document.getElementById('anf-docs').scrollIntoView({ block: 'start' })
}
const faq = computed(() => [
  [
    t('只有托管沙箱的应用权限，能部署吗？', 'Can I deploy with only an application account?'),
    t(
      '需要控制可信的 Linux 宿主和沙箱网络，并由编排器为每次运行分配独占入口。项目已在 Firecracker 环境验证，真实 E2B 平台接入及生产规模仍待验证。',
      'You need control of the trusted Linux host and networking, plus a dedicated entry point for each run. Firecracker has been tested. Live E2B integration and production scale remain unverified.'
    )
  ],
  [
    t(
      '哪些流量可以接管？检查 HTTPS 需要什么？',
      'What traffic is covered? What does HTTPS inspection require?'
    ),
    t(
      '透明接管覆盖 IPv4 TCP。除网关 DNS 外，普通 UDP、QUIC 和 IPv6 业务不在支持范围内。纯 TCP 中继无需代理 CA，检查 HTTPS 则需要沙箱里的客户端信任代理 CA。',
      'Interception covers IPv4 TCP with a gateway DNS exception. Ordinary UDP, QUIC and IPv6 traffic are outside scope. Raw TCP relay needs no proxy CA. For HTTPS inspection, sandbox clients must trust the proxy CA.'
    )
  ],
  [
    t(
      '一个沙箱能同时注入 API 密钥和直连数据库吗？',
      'Can a managed run also connect directly to a database?'
    ),
    t(
      '不能。受管运行只允许访问已绑定的 HTTPS 站点。如需裸 TCP 访问数据库，可以把这项任务拆到单独的普通运行，并只授权所需地址和端口。',
      'No. A managed run can access only its bound HTTPS services. Put raw database access in a separate run with a grant for just the required address and port.'
    )
  ]
])
</script>
<template>
  <section class="block guide" id="anf-docs">
    <div class="column">
      <div class="eyebrow">06 <span /> {{ t('技术文档', 'Documentation') }}</div>
      <div class="between">
        <h2>{{ t('从沙箱接入到日常运维', 'From integration to operations') }}</h2>
        <a class="more" :href="doc('guide/')">{{ t('全部文档', 'All docs') }}<Icon name="right" /></a>
      </div>
      <div class="book">
        <aside :aria-label="t('文档目录', 'Chapters')">
          <div class="chapters">
            <template v-for="group in groups" :key="group.title">
              <h4>{{ group.title }}</h4>
              <button
                v-for="i in group.items"
                :key="i"
                :aria-current="i === selected ? 'page' : undefined"
                @click="selected = i"
              >
                {{ articles[i].title }}
              </button>
            </template>
          </div>
          <label class="doc-choice"
            >{{ t('选择章节', 'Chapter') }}
            <select v-model="selected">
              <optgroup v-for="group in groups" :key="group.title" :label="group.title">
                <option v-for="i in group.items" :key="i" :value="i">{{ articles[i].title }}</option>
              </optgroup>
            </select>
          </label>
        </aside>
        <article class="reading" aria-live="polite">
          <h3>{{ current.title }}</h3>
          <p class="deck">{{ current.summary }}</p>
          <template v-for="([heading, body], i) in current.sections" :key="heading">
            <h4>{{ heading }}</h4>
            <p>{{ body }}</p>
            <Command v-if="selected === 0 && i > 0" :step="i - 1" />
          </template>
          <div class="reader-links">
            <a class="more" :href="doc(current.path)"
              >{{ t('阅读全文', 'Full guide') }}<Icon name="right"
            /></a>
            <button class="more" @click="goNext">
              {{ t('下一篇', 'Next') }} · {{ articles[next].title }}<Icon name="right" />
            </button>
          </div>
        </article>
      </div>
    </div>
    <ProjectVideo />
    <div class="column">
      <section class="faq" id="anf-faq">
        <div class="between">
          <h3>{{ t('部署前常见问题', 'Before you deploy') }}</h3>
          <a class="more" :href="doc('faq/')">{{ t('更多问题', 'All FAQ') }}<Icon name="right" /></a>
        </div>
        <details v-for="[question, answer] in faq" :key="question">
          <summary>{{ question }}</summary>
          <p>{{ answer }}</p>
        </details>
      </section>
    </div>
  </section>
</template>
