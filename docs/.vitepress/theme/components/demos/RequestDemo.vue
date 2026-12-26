<script setup>
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { useSite, logo } from '../site'
import Icon from '../Icon.vue'

const { t, doc } = useSite()
const selected = ref('allowed')
const tabs = computed(() => [
  { id: 'allowed', label: t('允许的域名', 'Allowed domain') },
  { id: 'restricted', label: t('受限的域名', 'Blocked domain') },
  { id: 'model', label: t('调用模型', 'Model API') }
])
const model = computed(() => selected.value === 'model')
const blocked = computed(() => selected.value === 'restricted')
const result = computed(() => {
  if (model.value)
    return {
      host: 'llm.example.test',
      service: t('模型服务', 'Model API'),
      status: t('返回 SSE 事件', 'Streams SSE events'),
      check: t('验证证书后注入密钥', 'Verifies TLS, then injects key'),
      verdict: t('受管调用', 'Managed'),
      text: t(
        '宿主校验通过后注入 Api-Key，逐条检查返回的 SSE 事件，发现密钥回显时中断该流。',
        'The host injects the Api-Key header and checks each SSE event. It stops the stream if the key is echoed back.'
      )
    }
  if (blocked.value)
    return {
      host: 'admin.example.test',
      service: t('管理后台', 'Admin console'),
      status: t('未收到请求', 'No request received'),
      check: t('域名未授权', 'Domain not listed'),
      verdict: t('已拦截', 'Blocked'),
      text: t(
        'admin.example.test 未获授权。即使它与文档站共用同一个 IP，宿主也会在转发前拦截请求。',
        'The host blocks admin.example.test before forwarding. Sharing the docs server’s IP does not grant access.'
      )
    }
  return {
    host: 'docs.example.test',
    service: t('文档站', 'Docs server'),
    status: t('收到请求', 'Request received'),
    check: t('域名已授权', 'Domain on allowlist'),
    verdict: t('已放行', 'Allowed'),
    text: t(
      'docs.example.test 在沙箱的内网域名白名单内，宿主将请求转发给文档站。',
      'The host forwards the request to docs.example.test because this run explicitly allows that internal domain.'
    )
  }
})
</script>

<template>
  <section class="block architecture" id="anf-architecture">
    <div class="column">
      <div class="eyebrow">02 <span /> {{ t('工作原理', 'How it works') }}</div>
      <div class="between">
        <h2>
          {{
            model
              ? t('调用模型时，密钥如何留在宿主机？', 'How do model keys stay on the host?')
              : t(
                  '同一个 IP，为什么只放行一个域名？',
                  'Two domains. One IP. Which request gets through?'
                )
          }}
        </h2>
        <a class="more" :href="doc('architecture/traffic')"
          >{{ t('查看完整链路', 'Trace a request') }}<Icon name="right"
        /></a>
      </div>
      <p class="lead">
        {{
          model
            ? t(
                '这个示例使用受管凭据策略。Agent 发起请求，宿主检查站点和接口权限，再验证上游证书。',
                'This separate example uses managed credentials. The host checks the site, the API rule and the upstream certificate.'
              )
            : t(
                '文档站和管理后台共用一个 IP。沙箱里的 Agent 用相同的方式访问两个站点，只有文档站在它的白名单内。',
                'The docs server and admin console share an IP. The agent sends the same request to both. Only the docs domain is on its allowlist.'
              )
        }}
      </p>
      <div class="workbench">
        <div class="bench-title">
          <div class="switch" role="group" :aria-label="t('查看不同请求的处理过程', 'Request examples')">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              :data-example="tab.id"
              :aria-pressed="selected === tab.id"
              @click="selected = tab.id"
            >
              {{ tab.label }}
            </button>
          </div>
          <span class="sample">{{ t('HTTPS 请求示例', 'HTTPS simulation') }}</span>
        </div>
        <div class="route" :data-result="selected">
          <div class="request mono">
            <b>{{ model ? 'POST' : 'GET' }}</b> https://<span>{{ result.host }}</span
            ><strong>{{ model ? '/v1/chat/completions' : '/' }}</strong>
          </div>
          <div class="track" aria-hidden="true">
            <div class="wire inbound"><i /></div>
            <div class="wire outbound"><i /></div>
            <div class="station agent"><img :src="withBase('/images/agent.svg')" alt="" /></div>
            <div class="station filter">
              <div class="chip"><img :src="withBase(logo)" alt="" /></div>
            </div>
            <div class="station server"><img :src="withBase('/images/server.svg')" alt="" /></div>
          </div>
          <div class="stage-names">
            <div>{{ t('AI 沙箱', 'AI sandbox') }}<small>vm-a</small></div>
            <div>
              AgentNetFence<small>{{ result.check }}</small>
            </div>
            <div>
              {{ result.service }}<small>{{ result.status }}</small>
            </div>
          </div>
          <div class="outcome" aria-live="polite">
            <div class="decision">
              <Icon :name="blocked ? 'blocked' : 'check'" /><b>{{ result.verdict }}</b>
            </div>
            <p>{{ result.text }}</p>
            <a class="more" :href="doc(model ? 'features/streaming' : 'scenarios/domains')"
              >{{ model ? t('流式检查', 'SSE checks') : t('策略说明', 'See policy') }}<Icon name="right"
            /></a>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
