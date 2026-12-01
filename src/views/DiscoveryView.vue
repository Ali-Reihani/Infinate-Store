<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { usePropertyStore } from '../stores/property'
import { useUserStore } from '../stores/user'
import { formatPrice } from '../utils/format'

const router = useRouter()
const store = usePropertyStore()
const user = useUserStore()
const filtersOpen = ref(true)
const selected = computed(() => store.properties.find((property) => property.id === store.selectedId))
store.load()

watch(() => store.filtered.length, (count) => {
  if (store.selectedId && !store.filtered.some((property) => property.id === store.selectedId)) store.selectedId = ''
})
</script>

<template>
  <section class="discovery-layout">
    <aside class="filter-panel" :class="{ compact: !filtersOpen }">
      <button class="panel-toggle" @click="filtersOpen = !filtersOpen">{{ filtersOpen ? 'Hide filters' : 'Show filters' }}</button>
      <template v-if="filtersOpen">
        <label class="search-box"><span>SEARCH</span><input v-model="store.query" placeholder="City, neighborhood, name" /></label>
        <div class="segmented">
          <button :class="{ active: !store.listing }" @click="store.listing = ''">All</button>
          <button :class="{ active: store.listing === 'Buy' }" @click="store.listing = 'Buy'">Buy</button>
          <button :class="{ active: store.listing === 'Rent' }" @click="store.listing = 'Rent'">Rent</button>
        </div>
        <label><span>PROPERTY TYPE</span><select v-model="store.type"><option value="">All types</option><option>Apartment</option><option>Villa</option><option>House</option><option>Commercial</option></select></label>
        <label><span>BEDROOMS</span><select v-model="store.bedrooms"><option :value="''">Any</option><option :value="1">1+</option><option :value="2">2+</option><option :value="3">3+</option><option :value="4">4+</option></select></label>
        <div class="dual-fields"><label><span>MIN PRICE</span><input v-model="store.minPrice" type="number" placeholder="0" /></label><label><span>MAX PRICE</span><input v-model="store.maxPrice" type="number" placeholder="Any" /></label></div>
        <label><span>SORT BY</span><select v-model="store.sort"><option value="featured">Featured</option><option value="lowest">Lowest price</option><option value="highest">Highest price</option><option value="area">Largest area</option></select></label>
        <button class="reset-button" @click="store.reset">Reset filters</button>
      </template>
    </aside>

    <div class="results-meta"><span>{{ store.filtered.length }} EXHIBITED RESIDENCES</span></div>
    <div class="property-strip">
      <article v-for="property in store.filtered" :key="property.id" class="property-card" :class="{ selected: store.selectedId === property.id }" @click="store.selectedId = property.id">
        <div class="card-image"><img :src="property.images[0]" :alt="property.title" /><span>{{ property.listing }}</span><button class="favorite" :class="{ on: user.favorites.includes(property.id) }" :aria-label="`Favorite ${property.title}`" @click.stop="user.toggleFavorite(property.id)">♥</button></div>
        <div class="card-body"><p>{{ property.city }} · {{ property.neighborhood }}</p><h3>{{ property.title }}</h3><div class="card-specs"><strong>{{ formatPrice(property) }}</strong><span>{{ property.area }} m²</span><span>{{ property.bedrooms }} BD</span></div></div>
        <button class="card-action" @click.stop="router.push(`/property/${property.id}`)">View Property ↗</button>
      </article>
    </div>

    <aside v-if="selected" class="selection-panel">
      <button class="close-selection" aria-label="Close selection" @click="store.selectedId = ''">×</button>
      <img :src="selected.images[0]" :alt="selected.title" />
      <p>{{ selected.city }} · {{ selected.type }}</p>
      <h2>{{ selected.title }}</h2>
      <div class="selection-specs"><span>{{ selected.area }} m²</span><span>{{ selected.bedrooms }} bedrooms</span><span>{{ selected.bathrooms }} baths</span></div>
      <strong>{{ formatPrice(selected) }}</strong>
      <button class="primary" @click="router.push(`/property/${selected.id}`)">Enter Property</button>
    </aside>
  </section>
</template>
