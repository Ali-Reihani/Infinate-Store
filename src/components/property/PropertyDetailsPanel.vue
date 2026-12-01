<script setup lang="ts">
import type { Property } from '../../types/property'
import { formatPrice } from '../../utils/format'

defineProps<{
  property: Property
}>()

const emit = defineEmits<{
  requestVisit: []
  openVirtualTour: []
  openFloorPlan: []
  openGallery: []
  openVideo: []
}>()
</script>

<template>
  <aside class="detail-card">
    <p>{{ property.city }} · {{ property.neighborhood }}</p>
    <h1>{{ property.title }}</h1>
    <strong>{{ formatPrice(property) }}</strong>

    <div class="detail-specs">
      <div><span>AREA</span><b>{{ property.area }} m²</b></div>
      <div><span>BEDS</span><b>{{ property.bedrooms }}</b></div>
      <div><span>BATHS</span><b>{{ property.bathrooms }}</b></div>
    </div>

    <p class="description">{{ property.description }}</p>
    <div class="amenities">
      <span v-for="amenity in property.amenities.slice(0, 5)" :key="amenity">{{ amenity }}</span>
    </div>
    <a v-if="property.sourceUrl" class="media-source" :href="property.sourceUrl" target="_blank" rel="noopener">
      Project source ↗
    </a>

    <div class="detail-actions">
      <button class="primary" @click="emit('requestVisit')">Request a Visit</button>
      <button @click="emit('openVirtualTour')">Virtual Tour</button>
    </div>
    <div class="detail-links">
      <button @click="emit('openFloorPlan')">Floor Plan</button>
      <button @click="emit('openGallery')">Photo Gallery</button>
      <button v-if="property.video" @click="emit('openVideo')">Property Video</button>
    </div>
  </aside>
</template>
