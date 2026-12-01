import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', component: () => import('../views/HomeView.vue'), meta: { section: 'Home' } },
    { path: '/discover', component: () => import('../views/DiscoveryView.vue'), meta: { section: 'Discover' } },
    { path: '/property/:id', component: () => import('../views/PropertyView.vue'), meta: { section: 'Property Detail' } },
    { path: '/tours', component: () => import('../views/ToursView.vue'), meta: { section: 'Virtual Tours' } },
    { path: '/favorites', component: () => import('../views/FavoritesView.vue'), meta: { section: 'Favorites' } },
    { path: '/compare', component: () => import('../views/CompareView.vue'), meta: { section: 'Compare' } },
    { path: '/about', component: () => import('../views/AboutView.vue'), meta: { section: 'About' } },
    { path: '/contact', component: () => import('../views/ContactView.vue'), meta: { section: 'Contact' } },
  ],
})

export default router
