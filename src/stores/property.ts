import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { ListingType, Property, PropertyType } from '../types/property'
import { propertyService } from '../services/propertyService'

export const usePropertyStore = defineStore('property', () => {
  const properties = ref<Property[]>([])
  const loaded = ref(false)
  const query = ref('')
  const listing = ref<ListingType | ''>('')
  const type = ref<PropertyType | ''>('')
  const bedrooms = ref<number | ''>('')
  const minPrice = ref<number | ''>('')
  const maxPrice = ref<number | ''>('')
  const sort = ref('featured')
  const selectedId = ref('')

  async function load() {
    if (loaded.value) return
    properties.value = await propertyService.getAll()
    loaded.value = true
  }

  const filtered = computed(() => {
    const q = query.value.toLowerCase()
    let result = properties.value.filter((property) =>
      (!q || [property.title, property.city, property.neighborhood, property.address].join(' ').toLowerCase().includes(q)) &&
      (!listing.value || property.listing === listing.value) &&
      (!type.value || property.type === type.value) &&
      (!bedrooms.value || property.bedrooms >= Number(bedrooms.value)) &&
      (!minPrice.value || property.price >= Number(minPrice.value)) &&
      (!maxPrice.value || property.price <= Number(maxPrice.value))
    )
    if (sort.value === 'lowest') result = [...result].sort((a, b) => a.price - b.price)
    if (sort.value === 'highest') result = [...result].sort((a, b) => b.price - a.price)
    if (sort.value === 'area') result = [...result].sort((a, b) => b.area - a.area)
    if (sort.value === 'featured') result = [...result].sort((a, b) => Number(b.featured) - Number(a.featured))
    return result
  })

  function reset() {
    query.value = ''; listing.value = ''; type.value = ''; bedrooms.value = ''
    minPrice.value = ''; maxPrice.value = ''; sort.value = 'featured'
  }

  return { properties, loaded, query, listing, type, bedrooms, minPrice, maxPrice, sort, selectedId, load, filtered, reset }
})
