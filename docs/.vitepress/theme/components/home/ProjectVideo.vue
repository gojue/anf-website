<script setup>
import { computed } from 'vue'
import { useSite } from '../site'

const { en } = useSite()
const videos = {
  en: {
    id: 'cZdipZIJRyibrKteKwLlXCY1puvCg00LcexvcbOfURZU',
    title: 'Meet AgentNetFence',
    duration: '04:10'
  },
  zh: {
    id: '8GrQ3Nu1fajeJDTwx01UdFKYdLmG6lkD6Y1iqP1zFmJY',
    title: 'AgentNetFence 项目介绍',
    duration: '04:10'
  }
}
const video = computed(() => (en.value ? videos.en : videos.zh))
</script>

<template>
  <section id="anf-video" class="project-video" aria-labelledby="anf-video-title">
    <div class="between">
      <h3 id="anf-video-title">{{ video.title }}</h3>
      <span class="mono">{{ video.duration }}</span>
    </div>
    <iframe
      :key="video.id"
      :src="'https://player.mux.com/' + video.id + '?title=0'"
      :title="video.title"
      loading="lazy"
      allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
      allowfullscreen
    ></iframe>
  </section>
</template>

<style scoped>
#anf .project-video {
  max-width: 1320px;
  margin: clamp(48px, 6cqw, 76px) auto 0;
  padding-inline: 36px;
}
#anf .project-video .between {
  align-items: baseline;
  margin-bottom: 20px;
}
.project-video .mono {
  color: var(--body);
  font-size: 13px;
}
.project-video iframe {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  border: 0;
  border-radius: 8px;
  background: var(--paper);
}
@media (max-width: 760px) {
  #anf .project-video {
    padding-inline: 24px;
  }
  #anf .project-video .between {
    margin-bottom: 16px;
  }
}
</style>
