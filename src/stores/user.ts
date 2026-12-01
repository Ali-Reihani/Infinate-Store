import { ref, watch } from 'vue'
import { defineStore } from 'pinia'

function readArray(key: string) {
  try { return JSON.parse(localStorage.getItem(key) || '[]') as string[] } catch { return [] }
}

export const useUserStore = defineStore('user', () => {
  const favorites = ref<string[]>(readArray('ie-favorites'))
  const comparison = ref<string[]>(readArray('ie-comparison'))
  const recent = ref<string[]>(readArray('ie-recent'))

  watch(favorites, (value) => localStorage.setItem('ie-favorites', JSON.stringify(value)), { deep: true })
  watch(comparison, (value) => localStorage.setItem('ie-comparison', JSON.stringify(value)), { deep: true })
  watch(recent, (value) => localStorage.setItem('ie-recent', JSON.stringify(value)), { deep: true })

  function toggleFavorite(id: string) {
    favorites.value = favorites.value.includes(id) ? favorites.value.filter((item) => item !== id) : [...favorites.value, id]
  }
  function toggleComparison(id: string) {
    if (comparison.value.includes(id)) comparison.value = comparison.value.filter((item) => item !== id)
    else if (comparison.value.length < 3) comparison.value = [...comparison.value, id]
  }
  function markRecent(id: string) {
    recent.value = [id, ...recent.value.filter((item) => item !== id)].slice(0, 8)
  }
  return { favorites, comparison, recent, toggleFavorite, toggleComparison, markRecent }
})
