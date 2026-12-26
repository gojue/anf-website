<script setup>
import { computed, onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import { themeKey } from '../../appearance'
import LanguageLink from './LanguageLink.vue'
import { useSite } from './site'

const { t } = useSite()
const { isDark } = useData()
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
})
const action = computed(() =>
  !mounted.value || isDark.value
    ? t('切换到浅色模式', 'Switch to light theme')
    : t('切换到深色模式', 'Switch to dark theme')
)
function toggleTheme() {
  isDark.value = !isDark.value
  try {
    localStorage.setItem(themeKey, isDark.value ? 'dark' : 'light')
  } catch {
    // The in-memory selection still applies if local storage is blocked.
  }
}
</script>

<template>
  <LanguageLink />
  <button class="anf-appearance" type="button" :title="action" :aria-label="action" @click="toggleTheme">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <g class="sun">
        <circle cx="12" cy="12" r="4.25" />
        <path
          d="M12 1.8v2.1m0 16.2v2.1M1.8 12h2.1m16.2 0h2.1M4.8 4.8l1.5 1.5m11.4 11.4 1.5 1.5M4.8 19.2l1.5-1.5M17.7 6.3l1.5-1.5"
        />
      </g>
      <path class="moon" d="M20.8 14.6A9.2 9.2 0 0 1 9.4 3.2a9.2 9.2 0 1 0 11.4 11.4Z" />
    </svg>
  </button>
</template>
