<script setup>
import { ref } from 'vue'
import { withBase } from 'vitepress'
import { useSite, repository, logo } from '../site'
import Icon from '../Icon.vue'
import Hero from './Hero.vue'
import Capabilities from './Capabilities.vue'
import RequestDemo from '../demos/RequestDemo.vue'
import RevocationDemo from '../demos/RevocationDemo.vue'
import ComparisonTable from '../comparison/ComparisonTable.vue'
import QuickStart from './QuickStart.vue'
import Reading from './Reading.vue'
import ProjectVideo from './ProjectVideo.vue'
import '../../styles/home.css'
import '../../styles/responsive.css'
import '../../styles/light-sections.css'

const playing = ref(true)
const projectVideo = ref(null)
const { t, doc, en } = useSite()
</script>

<template>
  <div id="anf" :class="{ english: en }">
    <div class="world" :class="{ paused: !playing }">
      <Hero v-model="playing" @watch-video="projectVideo.play()" />
      <main>
        <Capabilities />
        <RequestDemo />
        <RevocationDemo />
        <section class="block compare" id="anf-comparison">
          <div class="column">
            <div class="eyebrow">04 <span /> {{ t('方案对比', 'Compare') }}</div>
            <div class="between">
              <h2>{{ t('为什么选择 AgentNetFence？', 'Why choose AgentNetFence?') }}</h2>
              <a class="more" :href="doc('comparisons/')"
                >{{ t('完整对比', 'Full comparison') }}<Icon name="right"
              /></a>
            </div>
            <p class="lead">
              {{
                t(
                  '如果 Agent 的权限发生变化，已有连接何时关闭？如果服务把密钥写进响应，谁能在它回到沙箱前拦住它？',
                  'When access changes, what happens to an open connection? If an API echoes a key, what can stop it reaching the sandbox?'
                )
              }}
            </p>
            <ComparisonTable compact />
            <div class="between notes">
              <p>
                {{
                  t(
                    'OpenSandbox 指 Fast Sandbox。第三方信息依据截至 2026-12-25 的公开文档、源码和测试用例，未运行第三方实例。',
                    'OpenSandbox refers to Fast Sandbox. Third-party entries reflect public documentation, code and tests reviewed through 2026-12-25. No third-party instances were run.'
                  )
                }}
              </p>
              <a class="more" :href="doc('comparisons/methodology')"
                >{{ t('查看依据', 'Sources') }}<Icon name="right"
              /></a>
            </div>
          </div>
        </section>
        <QuickStart />
        <Reading>
          <template #video><ProjectVideo ref="projectVideo" /></template>
        </Reading>
      </main>
      <footer>
        <div class="column">
          <a class="brand" href="#anf-home"
            ><img class="mark" :src="withBase(logo)" alt="" width="28" height="28" />AgentNetFence</a
          >
          <div class="fine">
            © 2026 CFC4N <a :href="repository + '/blob/master/LICENSE'">Apache-2.0</a
            ><a :href="doc('community/')">{{ t('社区', 'Community') }}</a>
          </div>
          <a class="github" :href="repository" target="_blank" rel="noopener noreferrer"
            ><Icon name="git" />GitHub</a
          >
          <a class="up" href="#anf-home" :aria-label="t('回到首屏', 'Back to top')"
            ><Icon name="up"
          /></a>
        </div>
      </footer>
    </div>
  </div>
</template>
