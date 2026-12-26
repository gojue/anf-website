<script setup>
import { ref } from 'vue'
import Icon from '../Icon.vue'
import { useSite } from '../site'
const { t, doc } = useSite()
const after = ref(true)
const runs = [
  { name: 'A · TCP 6379', n: 8, revoked: true },
  { name: 'A · TCP 6380', n: 6 },
  { name: 'B', n: 12 }
]
</script>

<template>
  <section class="block verification" id="anf-experiment">
    <div class="column split">
      <div>
        <div class="eyebrow">03 <span /> {{ t('撤权实测', 'Revocation test') }}</div>
        <h2>
          {{ t('撤掉一个端口的权限，', 'Revoke a single port.') }}<br />{{
            t('其他连接会断吗？', 'What stays connected?')
          }}
        </h2>
        <p class="lead">
          {{
            t(
              '在这次 Linux 实验中，沙箱 A 和 B 使用相同的 IP 和 MAC。撤销 A 对 6379 端口的访问后，',
              'In this Linux test, sandboxes A and B shared an IP and MAC. After A lost access to port 6379, '
            )
          }}
          <strong>{{
            t(
              '8 条连接关闭，另 18 条保留原连接编号。',
              '8 connections closed and 18 kept their original IDs.'
            )
          }}</strong>
        </p>
        <a class="more" :href="doc('verification/network')"
          >{{ t('查看实验记录', 'View the test') }}<Icon name="right"
        /></a>
      </div>
      <div class="evidence">
        <div class="between">
          <strong>{{ t('TCP 连接状态', 'TCP connections') }}</strong>
          <div
            class="switch compact"
            role="group"
            :aria-label="t('对比撤权前后的连接', 'Before and after revocation')"
          >
            <button :aria-pressed="!after" @click="after = false">{{ t('撤权前', 'Before') }}</button>
            <button :aria-pressed="after" @click="after = true">{{ t('撤权后', 'After') }}</button>
          </div>
        </div>
        <div class="matrix" aria-live="polite">
          <div v-for="run in runs" :key="run.name" :class="{ lost: after && run.revoked }">
            <span>{{ run.name === 'B' ? t('B · 全部连接', 'B · All ports') : run.name }}</span>
            <span class="cells" aria-hidden="true"><i v-for="i in run.n" :key="i" /></span>
            <b
              >{{ run.n }}
              {{
                !after
                  ? t('条已连接', 'open')
                  : run.revoked
                    ? t('条关闭', 'closed')
                    : t('条保留', 'kept')
              }}</b
            >
          </div>
        </div>
        <div class="evidence-note">
          <span>{{
            t('Linux ARM64 · 模拟 VMM · 真实 TCP', 'Linux ARM64 · Simulated VMM · Real TCP')
          }}</span
          ><time>2026-12-25</time>
        </div>
      </div>
    </div>
  </section>
</template>
