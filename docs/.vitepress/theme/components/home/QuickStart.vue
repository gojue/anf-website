<script setup>
import { computed, ref, onBeforeUnmount } from 'vue'
import Icon from '../Icon.vue'
import { useSite, repository } from '../site'
import Command from './Command.vue'
import commands from './commands.json'

const { t, doc } = useSite()
const step = ref(0),
  feedback = ref(''),
  terminal = ref()
let timer
const tabs = computed(() => [
  t('1. 校验与预览', '1. Verify & preview'),
  t('2. 对比域名', '2. Compare domains')
])
function change(i) {
  step.value = i
  feedback.value = ''
}
async function copy() {
  const current = step.value
  try {
    await navigator.clipboard.writeText(commands[current])
    if (step.value !== current) return
    feedback.value = 'copied'
  } catch {
    const selection = window.getSelection()
    const range = document.createRange()
    range.selectNodeContents(terminal.value.querySelector('pre'))
    selection.removeAllRanges()
    selection.addRange(range)
    feedback.value = 'selected'
  }
  clearTimeout(timer)
  timer = setTimeout(() => (feedback.value = ''), 3200)
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <section class="block start" id="anf-start">
    <div class="column split">
      <div>
        <div class="eyebrow">05 <span /> {{ t('快速开始', 'Quick start') }}</div>
        <h2>{{ t('在本地验证域名白名单', 'Test an allowlist locally') }}</h2>
        <p class="lead">
          {{
            t(
              '下载 Linux 压缩包和 SHA256SUMS，在空目录中运行示例。离线演算无需 Go、root 权限或真实密钥，也不会修改宿主网络。',
              'Download the Linux archive and SHA256SUMS into an empty folder. The offline check needs no Go installation, root access or keys. It leaves your host network unchanged.'
            )
          }}
        </p>
        <div class="links">
          <a
            class="primary"
            :href="repository + '/releases/latest'"
            target="_blank"
            rel="noopener noreferrer"
            ><Icon name="download" />{{ t('下载 Linux 版本', 'Linux downloads') }}</a
          >
          <a class="more" :href="doc('guide/quick-start')"
            >{{ t('上手指南', 'Read guide') }}<Icon name="right"
          /></a>
        </div>
      </div>
      <div class="terminal" ref="terminal">
        <div class="terminal-tabs">
          <div class="switch" role="group" :aria-label="t('切换离线命令', 'Offline commands')">
            <button v-for="(label, i) in tabs" :key="i" :aria-pressed="step === i" @click="change(i)">
              {{ label }}
            </button>
          </div>
          <button class="copy" :aria-label="t('复制当前命令', 'Copy commands')" @click="copy">
            <Icon :name="feedback === 'copied' ? 'check' : 'copy'" /><span>{{
              feedback === 'copied' ? t('已复制', 'Copied') : t('复制', 'Copy')
            }}</span>
          </button>
        </div>
        <Command :step="step" />
        <div class="hint" aria-live="polite">
          <Icon name="terminal" />
          <span v-if="feedback === 'selected'">{{
            t('已选中命令，请用 ⌘C 或 Ctrl+C 复制。', 'Commands selected. Press ⌘C or Ctrl+C to copy.')
          }}</span>
          <span v-else-if="feedback === 'copied'">{{ t('命令已复制。', 'Copied to clipboard.') }}</span>
          <span v-else-if="step === 0">{{
            t(
              '在 vm-a 的 domains 列表中查看已授权的文档站。',
              'Look for the docs host under domains in the vm-a binding.'
            )
          }}</span>
          <span v-else>{{
            t(
              '文档站返回 allow_domain，管理后台返回 deny。',
              'Expect allow_domain for docs and deny for admin.'
            )
          }}</span>
        </div>
      </div>
    </div>
  </section>
</template>
