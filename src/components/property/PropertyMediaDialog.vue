<script setup lang="ts">
import type { Property } from '../../types/property'

defineProps<{
  property: Property
  mode: 'floor-plan' | 'gallery' | 'video' | null
}>()

const emit = defineEmits<{
  close: []
}>()
</script>

<template>
  <div v-if="mode" class="modal-backdrop" @click.self="emit('close')">
    <div class="modal" :class="mode === 'floor-plan' ? 'floor-modal' : 'gallery-modal'">
      <button class="modal-close" aria-label="Close media dialog" @click="emit('close')">×</button>

      <template v-if="mode === 'floor-plan'">
        <h2>Floor Plan</h2>
        <img :src="property.floorPlan" alt="Illustrative floor plan" />
        <p>Illustrative demo plan — not construction documentation.</p>
      </template>

      <template v-else-if="mode === 'gallery'">
        <h2>Photo Gallery</h2>
        <div class="gallery-grid">
          <img v-for="image in property.images" :key="image" :src="image" :alt="property.title" />
        </div>
      </template>

      <template v-else-if="property.video">
        <h2>Property Video</h2>
        <video :src="property.video" controls autoplay></video>
      </template>
    </div>
  </div>
</template>
