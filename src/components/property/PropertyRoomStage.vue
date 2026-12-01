<script setup lang="ts">
import type { Property } from '../../types/property'

defineProps<{
  property: Property
  roomIndex: number
}>()

const emit = defineEmits<{
  'update:roomIndex': [index: number]
}>()

function showRoom(index: number, roomCount: number) {
  emit('update:roomIndex', (index + roomCount) % roomCount)
}
</script>

<template>
  <div class="room-stage">
    <img :src="property.images[roomIndex % property.images.length]" :alt="`${property.roomNames[roomIndex]} view`" />
    <div class="room-vignette"></div>
    <div class="room-label">
      <span>ROOM {{ String(roomIndex + 1).padStart(2, '0') }}</span>
      <h2>{{ property.roomNames[roomIndex] }}</h2>
    </div>
    <button class="room-arrow prev" aria-label="Previous room" @click="showRoom(roomIndex - 1, property.roomNames.length)">←</button>
    <button class="room-arrow next" aria-label="Next room" @click="showRoom(roomIndex + 1, property.roomNames.length)">→</button>
  </div>
</template>
