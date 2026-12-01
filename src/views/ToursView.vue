<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { usePropertyStore } from '../stores/property'

const router = useRouter()
const store = usePropertyStore()
store.load()
const activeId = ref(store.properties[0]?.id || '')
const property = computed(() => store.properties.find((item) => item.id === activeId.value))
const roomIndex = ref(0)
const nextRoom = () => { if (property.value) roomIndex.value = (roomIndex.value + 1) % property.value.roomNames.length }
</script>

<template>
  <section v-if="property" class="tour-view">
    <div class="tour-stage">
      <img :src="property.images[roomIndex % property.images.length]" :alt="property.roomNames[roomIndex]" />
      <div class="room-vignette"></div>
      <div class="tour-label"><span>DEMO VIRTUAL TOUR</span><h1>{{ property.roomNames[roomIndex] }}</h1></div>
      <button class="tour-hotspot" aria-label="Move to next room" @click="nextRoom"><span>Move</span></button>
      <button class="tour-fullscreen" @click="($el as HTMLElement).requestFullscreen?.()">Fullscreen</button>
    </div>
    <aside class="tour-rail">
      <p class="eyebrow">VIRTUAL TOUR</p>
      <h2>{{ property.title }}</h2>
      <label>Choose residence<select v-model="activeId" @change="roomIndex = 0"><option v-for="item in store.properties" :key="item.id" :value="item.id">{{ item.title }}</option></select></label>
      <div class="room-list"><button v-for="(room, index) in property.roomNames" :key="room" :class="{ active: index === roomIndex }" @click="roomIndex = index"><span>{{ String(index + 1).padStart(2, '0') }}</span>{{ room }}</button></div>
      <button class="text-action" @click="router.push(`/property/${property.id}`)">Open Property →</button>
    </aside>
  </section>
</template>
