<script setup>
defineProps({ name: { type: String, required: true } })
const icons = {
  book: 'M12 6v15M2 4h6q4 0 4 3 0-3 4-3h6v14h-6q-4 0-4 3 0-3-4-3H2zM5 8h3m-3 3h3m8-3h3m-3 3h3',
  external: 'M5 19 19 5M6 5h13v13',
  left: 'M20 12H4m6-6-6 6 6 6',
  shield: 'M12 2.5l8 3v5.4c0 5-3.2 8.6-8 10.6-4.8-2-8-5.6-8-10.6V5.5zM8.5 12l2.4 2.4 4.7-5',
  denied: 'M12 2.5l8 3v5.4c0 5-3.2 8.6-8 10.6-4.8-2-8-5.6-8-10.6V5.5zM9.3 9.4l5.4 5.4m0-5.4-5.4 5.4',
  server: 'M4 3.5h16v6H4zM4 14.5h16v6H4zM7.5 6.5h1m-1 11h1',
  right: 'M4 12h16m-7-7 7 7-7 7',
  down: 'M6 9l6 6 6-6',
  playCircle: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM10 8.5l5.5 3.5-5.5 3.5Z',
  cross: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9l6 6m-6 0 6-6',
  up: 'M12 20V4M5 11l7-7 7 7',
  copy: 'M8 8h12v13H8zM4 16H3V3h12v1',
  check: 'M8 12l3 3 5-6M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  blocked: 'M5 5l14 14M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  download: 'M12 2v13M6 9l6 6 6-6M4 16v5h16v-5',
  pause: 'M8 5v14m8-14v14',
  play: 'M6 3l14 9-14 9Z',
  terminal: 'M4 5l7 7-7 7M13 19h8',
  git: 'M12 .5C5.55.5.3 5.8.3 12.2c0 5.2 3.4 9.5 8 11.1.6.1.8-.25.8-.56v-2.2c-3.25.7-3.9-1.39-3.9-1.39-.52-1.33-1.3-1.69-1.3-1.69-1.06-.7.08-.71.08-.71 1.16.08 1.77 1.2 1.77 1.2 1.06 1.8 2.74 1.28 3.42.98.1-.77.4-1.28.73-1.58-2.58-.3-5.3-1.28-5.3-5.73 0-1.27.44-2.3 1.2-3.12-.13-.3-.53-1.49.1-3.08 0 0 .99-.31 3.23 1.2.95-.26 1.94-.4 2.94-.4s1.99.14 2.92.4c2.24-1.51 3.23-1.2 3.23-1.2.63 1.59.23 2.78.12 3.08.76.82 1.2 1.85 1.2 3.12 0 4.46-2.72 5.43-5.31 5.73.42.37.79 1.08.79 2.18v3.23c0 .32.22.68.8.56a11.7 11.7 0 0 0-3.82-22.8Z'
}
</script>

<template>
  <i :data-ico="name" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none">
      <path v-if="name === 'git'" :d="icons.git" fill="currentColor" />
      <path
        v-else
        :d="icons[name]"
        stroke="currentColor"
        :stroke-width="name === 'pause' ? 3.6 : 1.9"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </i>
</template>
