<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { WorldEngine } from '../../core/WorldEngine'

const emit = defineEmits<{ ready: [] }>()
const host = ref<HTMLDivElement>()
const route = useRoute()
const router = useRouter()
let engine: WorldEngine | undefined
const onTimeMode = (event: Event) => {
  const detail = (event as CustomEvent<{ night: boolean }>).detail
  engine?.setTimeMode(detail.night)
}
onMounted(() => {
  if (!host.value) return
  engine = new WorldEngine(host.value)
  engine.setScene(route.path)
  engine.onProperty((id) => router.push(`/property/${id}`))
  window.addEventListener('ie-time-mode', onTimeMode)
  emit('ready')
})

watch(() => route.path, (path) => engine?.setScene(path))
onBeforeUnmount(() => {
  window.removeEventListener('ie-time-mode', onTimeMode)
  engine?.dispose()
})
</script>

<template><div ref="host" class="world-canvas" aria-hidden="true"></div></template>
