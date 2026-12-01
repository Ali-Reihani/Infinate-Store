<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { defineAsyncComponent } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import WorldCanvas from './components/core/WorldCanvas.vue'
import { usePropertyStore } from './stores/property'
import { useUserStore } from './stores/user'

const route = useRoute()
const router = useRouter()
const properties = usePropertyStore()
const user = useUserStore()
const GeographicIntro = defineAsyncComponent(() => import('./components/intro/GeographicIntro.vue'))
const menuOpen = ref(false)
const loading = ref(true)
const nightMode = ref(true)
const reducedMotionPreference = typeof window !== 'undefined'
  && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const introAlreadyPlayed = typeof window !== 'undefined'
  && sessionStorage.getItem('ie-intro-complete') === 'true'
const introVisible = ref(!reducedMotionPreference && !introAlreadyPlayed)
const portalWorldVisible = ref(false)

const section = computed(() => String(route.meta.section || 'Home'))
const nav = [
  { label: 'Discover', to: '/discover' },
  { label: 'Virtual Tours', to: '/tours' },
  { label: 'Favorites', to: '/favorites' },
  { label: 'Compare', to: '/compare' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

watch(() => route.fullPath, () => { menuOpen.value = false })
function toggleTimeMode() {
  nightMode.value = !nightMode.value
  window.dispatchEvent(new CustomEvent('ie-time-mode', { detail: { night: nightMode.value } }))
}
const syncTimeMode = (event: Event) => {
  nightMode.value = (event as CustomEvent<{ night: boolean }>).detail.night
}
function finishIntro() {
  sessionStorage.setItem('ie-intro-complete', 'true')
  introVisible.value = false
}
function replayIntro() {
  portalWorldVisible.value = false
  introVisible.value = true
}
function showPortalWorld() {
  portalWorldVisible.value = true
}
function onWorldReady() {
  loading.value = false
  if (portalWorldVisible.value) {
    window.dispatchEvent(new CustomEvent('ie-world-ready'))
  }
}
onMounted(() => {
  window.addEventListener('ie-time-mode', syncTimeMode)
  window.addEventListener('ie-replay-intro', replayIntro)
  if (reducedMotionPreference) {
    sessionStorage.setItem('ie-intro-complete', 'true')
  }
})
onBeforeUnmount(() => {
  window.removeEventListener('ie-time-mode', syncTimeMode)
  window.removeEventListener('ie-replay-intro', replayIntro)
})
setTimeout(() => { loading.value = false }, 1400)
properties.load()
</script>

<template>
  <div class="app-shell">
    <WorldCanvas v-if="!introVisible || portalWorldVisible" @ready="onWorldReady" />

    <header class="topbar">
      <button class="brand" aria-label="Go home" @click="router.push('/')">
        <img class="brand-logo" :src="nightMode ? '/logo-dark.png' : '/logo-light.png'" alt="" />
        <span>INFINITE ESTATE</span>
      </button>
      <nav class="desktop-nav" aria-label="Main navigation">
        <RouterLink v-for="item in nav" :key="item.to" :to="item.to">{{ item.label }}</RouterLink>
      </nav>
      <button class="time-mode-button" :aria-pressed="nightMode" :aria-label="nightMode ? 'Dark mode enabled. Switch to light mode' : 'Light mode enabled. Switch to dark mode'" :title="nightMode ? 'Switch to daylight' : 'Switch to night'" @click="toggleTimeMode">
        <img class="time-mode-icon" :src="nightMode ? '/icon-dark-mode.png' : '/icon-light-mode.png'" alt="" />
        <span>{{ nightMode ? 'Dark mode' : 'Light mode' }}</span>
      </button>
      <button class="menu-button" :aria-expanded="menuOpen" aria-label="Toggle menu" @click="menuOpen = !menuOpen">
        <span></span><span></span>
      </button>
    </header>

    <aside v-if="menuOpen" class="mobile-menu">
      <RouterLink v-for="item in nav" :key="item.to" :to="item.to">{{ item.label }}</RouterLink>
    </aside>

    <main class="route-overlay"><RouterView /></main>

    <div class="section-indicator" aria-live="polite">
      <strong>{{ section }}</strong>
    </div>
    <button v-if="route.path !== '/'" class="home-control" aria-label="Return home" @click="router.push('/')"></button>

    <div v-if="loading" class="loading-screen" aria-live="polite">
      <div class="loading-brand">INFINITE ESTATE</div>
      <div class="loading-line"><span></span></div>
      <div class="loading-label">FORMING ARCHITECTURE</div>
    </div>

    <GeographicIntro
      v-if="introVisible"
      @complete="finishIntro"
      @handoff="showPortalWorld"
    />
  </div>
</template>
