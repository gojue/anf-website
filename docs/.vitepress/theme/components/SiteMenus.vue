<script setup>
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData, useRoute } from 'vitepress'
import VPLink from 'vitepress/dist/client/theme-default/components/VPLink.vue'
import { navigation } from '../../config/nav'
import { useSite } from './site'

const props = defineProps({ home: Boolean, screenMenu: Boolean })
const { t, en } = useSite()
const { page } = useData()
const route = useRoute()
const groups = computed(() => navigation(en.value))
const prefix = props.home ? 'home' : props.screenMenu ? 'screen' : 'bar'
const root = ref(null)
const hamburger = ref(null)
const drawer = ref(false)
const current = ref('')
const closeScreen = inject('close-screen', null)
let hovered = false
let timer
let breakpoint

function inSection(group) {
  if (props.home) return false
  const path = page.value.relativePath.replace(/^en\//, '')
  return group.items.some((item) => path.startsWith(item.link.replace(/^\/(en\/)?/, '')))
}
function collapse() {
  clearTimeout(timer)
  current.value = ''
  hovered = false
}
function close() {
  collapse()
  drawer.value = false
}
function follow() {
  close()
  if (props.screenMenu) closeScreen?.()
}
function hover(event, id) {
  if (event.pointerType !== 'mouse' || props.screenMenu || breakpoint?.matches) return
  clearTimeout(timer)
  if (current.value !== id) {
    current.value = id
    hovered = true
  }
}
function leave(event, id) {
  if (event.pointerType !== 'mouse' || props.screenMenu || breakpoint?.matches) return
  const group = event.currentTarget
  timer = setTimeout(() => {
    if (current.value === id && !group.contains(document.activeElement)) collapse()
  }, 120)
}
function toggle(event, id) {
  clearTimeout(timer)
  // Pointer entry can precede the very first click on a disclosure button.
  current.value = current.value === id && !(hovered && event.detail) ? '' : id
  hovered = false
}
function onOutside(event) {
  if (!root.value?.contains(event.target)) close()
}
function onFocus(event) {
  if (!root.value?.contains(event.target)) close()
  else if (event.target.closest('[data-section]')?.dataset.section !== current.value) collapse()
}
async function step(event, id) {
  const group = event.currentTarget
  const items = Array.from(group.querySelectorAll('.anf-links a'))
  const from = items.indexOf(event.target)
  const direction = event.key === 'ArrowDown' ? 1 : -1
  clearTimeout(timer)
  current.value = id
  hovered = false
  await nextTick()
  items[
    from < 0
      ? direction === 1
        ? 0
        : items.length - 1
      : (from + direction + items.length) % items.length
  ]?.focus()
}
function escape(event) {
  if (current.value) {
    const button = root.value?.querySelector('[aria-controls="' + prefix + '-' + current.value + '"]')
    collapse()
    button?.focus()
  } else if (drawer.value) {
    close()
    hamburger.value?.focus()
  } else return
  event.preventDefault()
  event.stopPropagation()
}
watch(() => route.path, close)
onMounted(() => {
  breakpoint = window.matchMedia('(max-width: 767px)')
  breakpoint.addEventListener('change', close)
  document.addEventListener('pointerdown', onOutside)
  document.addEventListener('focusin', onFocus)
  document.addEventListener('keydown', onEscape)
})
function onEscape(event) {
  if (event.key === 'Escape' && (current.value || drawer.value)) escape(event)
}
onBeforeUnmount(() => {
  clearTimeout(timer)
  breakpoint?.removeEventListener('change', close)
  document.removeEventListener('pointerdown', onOutside)
  document.removeEventListener('focusin', onFocus)
  document.removeEventListener('keydown', onEscape)
})
</script>

<template>
  <div ref="root" class="anf-menus" :class="{ 'home-menus': home, 'doc-mobile': screenMenu }">
    <button
      v-if="home"
      ref="hamburger"
      class="anf-hamburger"
      type="button"
      aria-controls="home-sections"
      :aria-expanded="drawer"
      :aria-label="drawer ? t('关闭菜单', 'Close menu') : t('打开菜单', 'Open menu')"
      @click="drawer ? close() : (drawer = true)"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path :d="drawer ? 'M5 5l14 14M5 19 19 5' : 'M3 5h18M3 12h18M3 19h18'" />
      </svg>
    </button>
    <div class="anf-sections" :class="{ expanded: drawer }" :id="prefix + '-sections'">
      <div
        v-for="group in groups"
        :key="group.id"
        :data-section="group.id"
        class="anf-group"
        :class="{ open: current === group.id, active: inSection(group) }"
        @pointerenter="hover($event, group.id)"
        @pointerleave="leave($event, group.id)"
        @keydown.down.prevent="step($event, group.id)"
        @keydown.up.prevent="step($event, group.id)"
      >
        <div class="anf-heading">
          <VPLink :href="home && group.anchor ? group.anchor : group.items[0].link" @click="follow">{{
            group.text
          }}</VPLink>
          <button
            class="anf-toggle"
            type="button"
            :aria-controls="prefix + '-' + group.id"
            :aria-label="t(group.text + '子菜单', group.text + ' submenu')"
            :aria-expanded="current === group.id"
            @click="toggle($event, group.id)"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" /></svg>
            <span aria-hidden="true">{{ current === group.id ? '−' : '+' }}</span>
          </button>
        </div>
        <div class="anf-links" :id="prefix + '-' + group.id" v-show="current === group.id">
          <VPLink v-for="item in group.items" :key="item.link" :href="item.link" @click="follow">{{
            item.text
          }}</VPLink>
        </div>
      </div>
    </div>
  </div>
</template>
