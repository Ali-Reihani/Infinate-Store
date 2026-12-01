<script setup lang="ts">
import { useRouter } from 'vue-router'
const router = useRouter()
function replayIntro() {
  window.dispatchEvent(new CustomEvent('ie-replay-intro'))
}
</script>

<template>
  <section class="home-hero">
    <p class="eyebrow">AN ARCHITECTURAL UNIVERSE</p>
    <h1>DISCOVER A NEW<br />DIMENSION OF LIVING</h1>
    <p class="hero-copy">Explore extraordinary properties through an entirely new real estate experience.</p>
    <div class="hero-actions">
      <button class="primary" @click="router.push('/discover')">Explore Properties <span>↗</span></button>
      <button class="text-action" @click="router.push('/tours')">Discover Virtual Tours <span>→</span></button>
      <button class="text-action replay-journey" @click="replayIntro">Replay geographic journey <span>↗</span></button>
    </div>
  </section>
</template>
