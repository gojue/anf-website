import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

export const repository = 'https://github.com/gojue/AgentNetFence'
export const logo = '/logo/agentnetfence-logo.svg'

export function useSite() {
  const { lang } = useData()
  const en = computed(() => lang.value.startsWith('en'))
  const t = (zh, english) => (en.value ? english : zh)
  function doc(page) {
    return withBase(t('/', '/en/') + page + (page.endsWith('/') ? '' : '.html'))
  }
  return { en, t, doc }
}
