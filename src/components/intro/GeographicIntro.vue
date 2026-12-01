<script setup lang="ts">
import { gsap } from 'gsap'
import type { Map as MapLibreMap, Marker } from 'maplibre-gl'
import { onBeforeUnmount, onMounted, ref } from 'vue'
import 'maplibre-gl/dist/maplibre-gl.css'
import mapWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'

const emit = defineEmits<{ complete: []; handoff: [] }>()
const mapElement = ref<HTMLDivElement>()
const title = ref('EARTH')
const subtitle = ref('EUROPE · MIDDLE EAST')
const progress = ref(2)
const mapStatus = ref('')
const portalActive = ref(false)
const worldRevealed = ref(false)
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

let map: MapLibreMap | undefined
let marker: Marker | undefined
let completionTimer: number | undefined
let readyTimer: number | undefined
let disposed = false
let completed = false

const places = {
  turkey: { center: [35.2316631, 39.294076] as [number, number], zoom: 4.5 },
  istanbul: { center: [28.9758715, 41.006381] as [number, number], zoom: 9.2 },
  esenyurt: { center: [28.6801113, 41.0342862] as [number, number], zoom: 13.2 },
  alminaTower: { center: [28.676550783532, 41.021323819189] as [number, number], zoom: 18.1 },
}

function complete() {
  if (completed) return
  completed = true
  emit('complete')
}

function setStage(name: string, detail: string, value: number) {
  title.value = name
  subtitle.value = detail
  progress.value = value
  if (title.value) {
    gsap.fromTo('.geo-intro__title', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.75, ease: 'power2.out' })
    gsap.fromTo('.geo-intro__subtitle', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.75, delay: 0.08, ease: 'power2.out' })
  }
}

function flyTo(
  center: [number, number],
  zoom: number,
  duration: number,
  pitch = 0,
) {
  return new Promise<void>((resolve) => {
    if (!map || disposed) {
      resolve()
      return
    }
    map.once('moveend', () => resolve())
    map.flyTo({
      center,
      zoom,
      pitch,
      bearing: 0,
      duration: reducedMotion ? 0 : duration,
      essential: true,
      curve: 1.35,
      speed: 1.25,
    })
  })
}

async function runJourney() {
  if (!map || disposed) return
  progress.value = 8
  if (reducedMotion) {
    setStage('ALMINA TOWER', 'ESENYURT · ISTANBUL', 92)
    map.jumpTo({ center: places.alminaTower.center, zoom: places.alminaTower.zoom, pitch: 45 })
    marker?.setLngLat(places.alminaTower.center).addTo(map)
    completionTimer = window.setTimeout(complete, 800)
    return
  }

  map.easeTo({ center: [-5, 37], zoom: 1.45, duration: 1300, essential: true })
  await new Promise((resolve) => window.setTimeout(resolve, 1400))
  if (disposed) return

  setStage('TURKEY', 'A BRIDGE BETWEEN EUROPE AND ASIA', 22)
  marker?.setLngLat(places.turkey.center).addTo(map!)
  await flyTo(places.turkey.center, places.turkey.zoom, 2100)
  if (disposed) return

  setStage('ISTANBUL', 'THE CITY BETWEEN TWO CONTINENTS', 39)
  marker?.setLngLat(places.istanbul.center)
  await flyTo(places.istanbul.center, places.istanbul.zoom, 2200)
  if (disposed) return

  if (map) {
    map.setProjection({ type: 'mercator' })
    try {
      map.setTerrain({ source: 'ie-terrain', exaggeration: 1.1 })
    } catch (error) {
      console.warn('Terrain relief is unavailable; continuing with satellite imagery.', error)
      mapStatus.value = 'TERRAIN UNAVAILABLE · SATELLITE MAP ACTIVE'
    }
  }
  setStage('ESENYURT', 'ISTANBUL · EUROPEAN SIDE', 56)
  marker?.setLngLat(places.esenyurt.center)
  await flyTo(places.esenyurt.center, places.esenyurt.zoom, 2100)
  if (disposed) return

  setStage('ALMINA TOWER', 'ESENYURT · ISTANBUL', 88)
  marker?.setLngLat(places.alminaTower.center)
  await flyTo(places.alminaTower.center, places.alminaTower.zoom, 2700, 52)
  if (disposed) return

  await new Promise((resolve) => window.setTimeout(resolve, 600))
  if (disposed) return
  portalActive.value = true
  setStage('INFINITE ESTATE', 'DISCOVER A NEW DIMENSION OF LIVING', 100)
  await new Promise((resolve) => window.setTimeout(resolve, 1200))
  if (disposed) return
  marker?.remove()
  marker = undefined
  map?.remove()
  map = undefined
  emit('handoff')
  completionTimer = window.setTimeout(complete, 7000)
}

function onWorldReady() {
  if (!portalActive.value || disposed || completed) return
  worldRevealed.value = true
  if (completionTimer !== undefined) window.clearTimeout(completionTimer)
  completionTimer = window.setTimeout(complete, 1400)
}

function addGeographicLayers(instance: MapLibreMap) {
  instance.addSource('ie-satellite', {
    type: 'raster',
    tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
    tileSize: 256,
    maxzoom: 19,
    attribution: 'Satellite imagery © Esri, Maxar, Earthstar Geographics, and the GIS User Community',
  })
  const firstLandLayer = instance.getStyle().layers?.find((layer) => layer.id === 'landuse_residential')?.id
  instance.addLayer({
    id: 'ie-satellite-imagery',
    type: 'raster',
    source: 'ie-satellite',
    paint: { 'raster-opacity': 0.98 },
  }, firstLandLayer)

  instance.addSource('ie-terrain', {
    type: 'raster-dem',
    tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
    tileSize: 256,
    maxzoom: 15,
    encoding: 'terrarium',
    attribution: 'Elevation data © AWS Terrain Tiles',
  })

}

onMounted(async () => {
  window.addEventListener('ie-world-ready', onWorldReady)
  readyTimer = window.setTimeout(() => {
    if (!map?.isStyleLoaded()) {
      mapStatus.value = 'MAP SERVICE IS TAKING TOO LONG · ENTER THE SITE ANYTIME'
      complete()
    }
  }, 5000)

  try {
    const maplibregl = await import('maplibre-gl')
    if (disposed || !mapElement.value) return
    maplibregl.setWorkerUrl(mapWorkerUrl)
    const markerElement = document.createElement('div')
    markerElement.className = 'geo-marker'
    map = new maplibregl.Map({
      container: mapElement.value,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: [-24, 36],
      zoom: 1.25,
      pitch: 0,
      bearing: 0,
      interactive: false,
      attributionControl: { compact: true },
      canvasContextAttributes: { antialias: true },
    })
    marker = new maplibregl.Marker({ element: markerElement, anchor: 'center' })
    map.on('error', (event) => {
      if (event.error.message.includes('ArcGIS')) {
        mapStatus.value = 'SATELLITE LAYER UNAVAILABLE · VECTOR MAP ACTIVE'
      } else if (event.error.message.includes('terrarium')) {
        mapStatus.value = 'RELIEF LAYER UNAVAILABLE · MAP JOURNEY CONTINUES'
      } else {
        console.warn('Geographic map service reported an error.', event.error)
      }
    })
    map.once('load', () => {
      if (!map || disposed) return
      if (readyTimer !== undefined) window.clearTimeout(readyTimer)
      map.setProjection({ type: 'globe' })
      map.setSky({
        'sky-color': '#080b12',
        'horizon-color': '#17202c',
        'sky-horizon-blend': 0.5,
      })
      try {
        addGeographicLayers(map)
      } catch (error) {
        console.error('Unable to add optional satellite or terrain layers.', error)
        mapStatus.value = 'SATELLITE LAYER UNAVAILABLE · VECTOR MAP ACTIVE'
      }
      void runJourney()
    })
  } catch (error) {
    console.error('Unable to load the geographic intro map.', error)
    mapStatus.value = 'MAP UNAVAILABLE · ENTERING THE ESTATE'
    completionTimer = window.setTimeout(complete, 1800)
  }
})

onBeforeUnmount(() => {
  disposed = true
  window.removeEventListener('ie-world-ready', onWorldReady)
  if (readyTimer !== undefined) window.clearTimeout(readyTimer)
  if (completionTimer !== undefined) window.clearTimeout(completionTimer)
  gsap.killTweensOf('.geo-intro__title, .geo-intro__subtitle')
  marker?.remove()
  map?.remove()
})
</script>

<template>
  <section class="geo-intro" :class="{ 'geo-intro--portal': portalActive, 'geo-intro--revealed': worldRevealed }" aria-label="Cinematic geographic introduction">
    <div ref="mapElement" class="geo-intro__map" aria-hidden="true"></div>
    <div class="geo-intro__vignette" aria-hidden="true"></div>
    <div class="geo-intro__brand">INFINITE ESTATE <span>·</span> A JOURNEY HOME</div>
    <div class="geo-intro__copy" aria-live="polite">
      <p class="geo-intro__eyebrow">A GEOGRAPHIC JOURNEY</p>
      <h1 class="geo-intro__title">{{ title }}</h1>
      <p class="geo-intro__subtitle">{{ subtitle }}</p>
    </div>
    <div v-if="!portalActive" class="geo-intro__marker-label" aria-hidden="true">
      <span></span> ALMINA TOWER
    </div>
    <div v-if="mapStatus" class="geo-intro__status" role="status">{{ mapStatus }}</div>
    <div class="geo-intro__footer">
      <div class="geo-intro__progress" role="progressbar" aria-label="Journey progress" :aria-valuenow="progress" aria-valuemin="0" aria-valuemax="100">
        <span :style="{ width: `${progress}%` }"></span>
      </div>
    </div>
    <button class="geo-intro__skip" type="button" @click="complete">Enter the website <span>↗</span></button>
    <div v-if="portalActive" class="geo-intro__portal" aria-hidden="true"></div>
  </section>
</template>

<style scoped>
.geo-intro {
  position: fixed;
  z-index: 200;
  inset: 0;
  overflow: hidden;
  color: #f1efe7;
  background: #07090d;
  isolation: isolate;
}
.geo-intro__map,
.geo-intro__vignette,
.geo-intro__portal {
  position: absolute;
  inset: 0;
}
.geo-intro__map { z-index: -3; }
.geo-intro__vignette {
  z-index: -2;
  pointer-events: none;
  transition: opacity 1.4s ease;
  background:
    radial-gradient(ellipse at 50% 48%, transparent 20%, rgba(5, 6, 9, .2) 58%, rgba(5, 6, 9, .85) 100%),
    linear-gradient(180deg, rgba(5, 6, 9, .35), transparent 35%, transparent 65%, rgba(5, 6, 9, .7));
}
.geo-intro__brand {
  position: absolute;
  top: 34px;
  left: 42px;
  font-size: 10px;
  letter-spacing: 2.4px;
}
.geo-intro__brand span { color: #b9a779; padding: 0 7px; }
.geo-intro__copy {
  position: absolute;
  left: max(8vw, 28px);
  bottom: 23%;
  max-width: min(690px, 80vw);
  text-shadow: 0 2px 24px rgba(0, 0, 0, .7);
}
.geo-intro__eyebrow {
  margin: 0 0 16px;
  color: #d3c092;
  font-size: 9px;
  letter-spacing: 3px;
}
.geo-intro__title {
  margin: 0;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(42px, 8vw, 102px);
  font-weight: 400;
  line-height: .95;
  letter-spacing: -.035em;
}
.geo-intro__subtitle {
  margin: 17px 0 0;
  color: rgba(245, 242, 232, .83);
  font-size: 10px;
  letter-spacing: 2.5px;
}
.geo-intro__marker-label {
  position: absolute;
  top: 46%;
  left: 52%;
  display: flex;
  align-items: center;
  gap: 9px;
  color: #f1e4bb;
  font-size: 8px;
  letter-spacing: 1.8px;
  text-shadow: 0 2px 12px #000;
}
.geo-intro__marker-label span {
  width: 7px;
  height: 7px;
  border: 1px solid #e6cc86;
  border-radius: 50%;
  box-shadow: 0 0 13px #d4ae55;
}
.geo-intro__status {
  position: absolute;
  top: 76px;
  right: 38px;
  max-width: min(360px, 50vw);
  color: #e6cc86;
  font-size: 8px;
  line-height: 1.6;
  letter-spacing: 1.4px;
  text-align: right;
}
.geo-intro__footer {
  position: absolute;
  bottom: 28px;
  left: 42px;
  width: min(410px, calc(100vw - 84px));
}
.geo-intro__progress {
  width: 100%;
  height: 1px;
  background: rgba(241, 239, 231, .3);
}
.geo-intro__progress span {
  display: block;
  height: 100%;
  background: #d3bc83;
  transition: width .8s ease;
}
.geo-intro__skip {
  position: absolute;
  top: 27px;
  right: 38px;
  border: 1px solid rgba(241, 239, 231, .45);
  background: rgba(8, 9, 12, .48);
  color: #f1efe7;
  padding: 11px 15px;
  font-size: 8px;
  letter-spacing: 1.4px;
  text-transform: uppercase;
}
.geo-intro__skip span { color: #e6cc86; margin-left: 12px; }
.geo-intro__portal {
  z-index: -1;
  pointer-events: none;
  background: radial-gradient(ellipse at 52% 47%, rgba(226, 198, 129, .16), transparent 48%);
  animation: portal-glow 2.1s ease-in-out forwards;
}
.geo-intro--portal .geo-intro__map { animation: map-fade 2.2s ease forwards; }
.geo-intro--portal { background: transparent; }
.geo-intro--revealed .geo-intro__vignette,
.geo-intro--revealed .geo-intro__brand,
.geo-intro--revealed .geo-intro__copy,
.geo-intro--revealed .geo-intro__status,
.geo-intro--revealed .geo-intro__marker-label,
.geo-intro--revealed .geo-intro__footer,
.geo-intro--revealed .geo-intro__skip,
.geo-intro--revealed .geo-intro__portal {
  opacity: 0;
  transition: opacity 1.1s ease;
  pointer-events: none;
}
.geo-marker {
  width: 15px;
  height: 15px;
  border: 1px solid #f0d48b;
  border-radius: 50%;
  background: rgba(210, 170, 81, .2);
  box-shadow: 0 0 0 7px rgba(210, 170, 81, .16), 0 0 24px 8px rgba(210, 170, 81, .55);
}
@keyframes portal-glow { from { opacity: 0; } 45% { opacity: 1; } to { opacity: .8; } }
@keyframes map-fade { to { opacity: .12; transform: scale(1.035); filter: blur(2px); } }
@media (max-width: 700px) {
  .geo-intro__brand { top: 22px; left: 18px; font-size: 8px; letter-spacing: 1.7px; }
  .geo-intro__skip { top: 14px; right: 14px; padding: 10px 11px; font-size: 7px; }
  .geo-intro__status { top: 67px; right: 18px; font-size: 7px; }
  .geo-intro__copy { left: 20px; bottom: 24%; max-width: calc(100vw - 40px); }
  .geo-intro__title { font-size: clamp(42px, 13vw, 70px); }
  .geo-intro__subtitle { font-size: 8px; letter-spacing: 1.5px; line-height: 1.7; }
  .geo-intro__marker-label { top: 43%; left: 49%; font-size: 7px; }
  .geo-intro__footer { left: 18px; bottom: 17px; width: calc(100vw - 36px); }
  .geo-intro__credits { flex-direction: column; gap: 4px; font-size: 6px; }
}
@media (prefers-reduced-motion: reduce) {
  .geo-intro__progress span { transition: none; }
  .geo-intro__portal,
  .geo-intro--portal .geo-intro__map { animation: none; }
}
</style>
