<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePropertyStore } from '../stores/property'
import { useUserStore } from '../stores/user'
import { formatPrice } from '../utils/format'

const router = useRouter()
const store = usePropertyStore()
const user = useUserStore()
store.load()
const properties = computed(() => user.comparison.map((id) => store.properties.find((item) => item.id === id)).filter((item) => !!item))
const rows = computed(() => [
  ['Price', ...properties.value.map((item) => formatPrice(item!))],
  ['Location', ...properties.value.map((item) => `${item!.city}, ${item!.neighborhood}`)],
  ['Area', ...properties.value.map((item) => `${item!.area} m²`)],
  ['Bedrooms', ...properties.value.map((item) => String(item!.bedrooms))],
  ['Bathrooms', ...properties.value.map((item) => String(item!.bathrooms))],
  ['Type', ...properties.value.map((item) => item!.type)],
  ['Year', ...properties.value.map((item) => String(item!.year))],
])
</script>

<template>
  <section class="compare-view">
    <header class="collection-header"><div><p class="eyebrow">SPATIAL COMPARISON</p><h1>Compare residences</h1></div><button class="primary" @click="router.push('/discover')">Add residences</button></header>
    <div v-if="properties.length" class="compare-grid" :style="{ '--compare-count': properties.length }">
      <div class="compare-models"><div v-for="property in properties" :key="property!.id" class="compare-model"><img :src="property!.images[0]" :alt="property!.title" /><button @click="router.push(`/property/${property!.id}`)">{{ property!.title }} ↗</button><button class="remove-compare" @click="user.toggleComparison(property!.id)">×</button></div></div>
      <div class="comparison-table"><div v-for="row in rows" :key="row[0]" class="comparison-row"><span>{{ row[0] }}</span><strong v-for="(value, index) in row.slice(1)" :key="index">{{ value }}</strong></div></div>
    </div>
    <div v-else class="empty-state"><span>⌑</span><h2>Select up to three residences</h2><p>Use the compare control on property cards or detail views.</p><button class="primary" @click="router.push('/discover')">Explore collection</button></div>
  </section>
</template>
