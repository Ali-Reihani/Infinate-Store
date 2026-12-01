<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PropertyBookingDialog from '../components/property/PropertyBookingDialog.vue'
import PropertyDetailsPanel from '../components/property/PropertyDetailsPanel.vue'
import PropertyMediaDialog from '../components/property/PropertyMediaDialog.vue'
import PropertyRoomStage from '../components/property/PropertyRoomStage.vue'
import { usePropertyStore } from '../stores/property'
import { useUserStore } from '../stores/user'

const route = useRoute()
const router = useRouter()
const properties = usePropertyStore()
const user = useUserStore()

const roomIndex = ref(0)
const night = ref(false)
const bookingOpen = ref(false)
const mediaDialog = ref<'floor-plan' | 'gallery' | 'video' | null>(null)

const property = computed(() =>
  properties.properties.find((item) => item.id === route.params.id),
)

watch(night, (isNight) => {
  window.dispatchEvent(new CustomEvent('ie-time-mode', { detail: { night: isNight } }))
}, { immediate: true })

watch(() => route.params.id, (id) => {
  if (typeof id === 'string') user.markRecent(id)
  roomIndex.value = 0
}, { immediate: true })
</script>

<template>
  <section v-if="property" class="property-detail" :class="{ night }">
    <div class="detail-top">
      <button class="back-button" @click="router.push('/discover')">← Back to Properties</button>
      <div class="detail-tools">
        <button
          :class="{ active: user.favorites.includes(property.id) }"
          @click="user.toggleFavorite(property.id)"
        >♥ Save</button>
        <button
          :class="{ active: user.comparison.includes(property.id) }"
          @click="user.toggleComparison(property.id)"
        >＋ Compare</button>
        <button @click="night = !night">{{ night ? '☀ Day' : '☾ Night' }}</button>
      </div>
    </div>

    <PropertyRoomStage v-model:room-index="roomIndex" :property="property" />

    <PropertyDetailsPanel
      :property="property"
      @request-visit="bookingOpen = true"
      @open-virtual-tour="router.push('/tours')"
      @open-floor-plan="mediaDialog = 'floor-plan'"
      @open-gallery="mediaDialog = 'gallery'"
      @open-video="mediaDialog = 'video'"
    />

    <PropertyMediaDialog
      :property="property"
      :mode="mediaDialog"
      @close="mediaDialog = null"
    />
    <PropertyBookingDialog
      v-model:open="bookingOpen"
      :property="property"
    />
  </section>
</template>
