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
const favorites = computed(() => store.properties.filter((item) => user.favorites.includes(item.id)))
const recent = computed(() => user.recent.map((id) => store.properties.find((item) => item.id === id)).filter(Boolean))
</script>

<template>
  <section class="collection-view">
    <header class="collection-header"><div><p class="eyebrow">PERSONAL COLLECTION</p><h1>Saved residences</h1></div><button class="primary" :disabled="favorites.length < 2" @click="router.push('/compare')">Compare saved</button></header>
    <div v-if="favorites.length" class="collection-grid">
      <article v-for="property in favorites" :key="property.id" class="collection-card">
        <img :src="property.images[0]" :alt="property.title" />
        <div><p>{{ property.city }} · {{ property.type }}</p><h2>{{ property.title }}</h2><strong>{{ formatPrice(property) }}</strong><div class="collection-actions"><button @click="router.push(`/property/${property.id}`)">View</button><button @click="user.toggleFavorite(property.id)">Remove</button><button @click="user.toggleComparison(property.id)">Compare {{ user.comparison.includes(property.id) ? '✓' : '+' }}</button></div></div>
      </article>
    </div>
    <div v-else class="empty-state"><span>♡</span><h2>No saved residences yet</h2><p>Explore the collection and save properties you want to revisit.</p><button class="primary" @click="router.push('/discover')">Discover properties</button></div>
    <section v-if="recent.length" class="recent-row"><h3>Recently viewed</h3><button v-for="item in recent" :key="item!.id" @click="router.push(`/property/${item!.id}`)"><img :src="item!.images[0]" :alt="item!.title" /><span>{{ item!.title }}</span></button></section>
  </section>
</template>
