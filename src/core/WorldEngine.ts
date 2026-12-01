import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import gsap from 'gsap'
import propertiesData from '../data/properties.json'
import type { Property } from '../types/property'

export class WorldEngine {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(38, 1, 0.1, 400)
  private controls: OrbitControls
  private host: HTMLElement
  private clock = new THREE.Clock()
  private frame = 0
  private world = new THREE.Group()
  private interactive: THREE.Object3D[] = []
  private raycaster = new THREE.Raycaster()
  private pointer = new THREE.Vector2()
  private propertyCallback?: (id: string) => void
  private disposed = false
  private hemisphere!: THREE.HemisphereLight
  private keyLight!: THREE.DirectionalLight
  private nightLights: THREE.Object3D[] = []
  private stars?: THREE.Points
  private celestial?: THREE.Mesh
  private isNight = true

  constructor(host: HTMLElement) {
    this.host = host
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 0.92
    this.host.appendChild(this.renderer.domElement)

    this.scene.background = new THREE.Color('#10110f')
    this.scene.fog = new THREE.FogExp2('#10110f', 0.018)
    this.camera.position.set(18, 12, 34)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.045
    this.controls.minDistance = 8
    this.controls.maxDistance = 52
    this.controls.maxPolarAngle = Math.PI * 0.48

    this.addLights()
    this.scene.add(this.world)
    this.buildBase()
    this.setTimeMode(true)
    this.resize()
    window.addEventListener('resize', this.resize)
    this.renderer.domElement.addEventListener('pointermove', this.pointerMove)
    this.renderer.domElement.addEventListener('click', this.click)
    this.animate()
  }

  private addLights() {
    this.hemisphere = new THREE.HemisphereLight('#8ea8c4', '#171915', 0.85)
    this.scene.add(this.hemisphere)
    this.keyLight = new THREE.DirectionalLight('#c8d9ff', 1.1)
    this.keyLight.position.set(-18, 28, 16)
    this.keyLight.castShadow = true
    this.keyLight.shadow.mapSize.set(1024, 1024)
    this.keyLight.shadow.camera.left = -35
    this.keyLight.shadow.camera.right = 35
    this.keyLight.shadow.camera.top = 35
    this.keyLight.shadow.camera.bottom = -35
    this.scene.add(this.keyLight)
  }

  private buildBase() {
    const ground = new THREE.Mesh(
      new THREE.CylinderGeometry(48, 52, 1.2, 96),
      new THREE.MeshStandardMaterial({ color: '#1f211f', roughness: 0.92, metalness: 0.02 })
    )
    ground.position.y = -1
    ground.receiveShadow = true
    this.world.add(ground)

    const road = new THREE.Mesh(
      new THREE.RingGeometry(10, 36, 96),
      new THREE.MeshStandardMaterial({ color: '#252824', roughness: 0.76, metalness: 0.06 })
    )
    road.rotation.x = -Math.PI / 2
    road.position.y = -0.37
    road.receiveShadow = true
    this.world.add(road)

    for (let lane = 0; lane < 3; lane++) {
      const radius = 17 + lane * 6
      const laneMark = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.055, 6, 96),
        new THREE.MeshStandardMaterial({ color: '#d1c7a3', emissive: '#d1c7a3', emissiveIntensity: 0.18, roughness: 0.35 })
      )
      laneMark.rotation.x = Math.PI / 2
      laneMark.position.y = -0.34
      this.world.add(laneMark)
    }

    for (let direction = 0; direction < 8; direction++) {
      const angle = (direction / 8) * Math.PI * 2
      const distance = 31
      const streetLight = new THREE.Group()
      streetLight.position.set(Math.cos(angle) * distance, 0, Math.sin(angle) * distance)

      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.07, 3.2, 10),
        new THREE.MeshStandardMaterial({ color: '#171917', roughness: 0.28, metalness: 0.72 })
      )
      pole.position.y = 1.2
      pole.castShadow = true
      streetLight.add(pole)

      const lamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.12, 0.32),
        new THREE.MeshStandardMaterial({
          color: '#fff1bd',
          emissive: '#ffd78a',
          emissiveIntensity: 2.8,
          roughness: 0.2,
        })
      )
      lamp.position.set(0, 2.82, 0)
      lamp.name = 'street-lamp'
      streetLight.add(lamp)
      this.nightLights.push(lamp)

      const glow = new THREE.PointLight('#ffd78a', 3.5, 8, 2)
      glow.position.set(0, 2.55, 0)
      glow.name = 'street-glow'
      streetLight.add(glow)
      this.nightLights.push(glow)
      this.world.add(streetLight)
    }

    this.buildShops()
    this.buildGreenery()
    this.buildSky()
  }

  private buildShops() {
    const shopNames = ['CAFE', 'MARKET', 'ATELIER', 'BAKERY']
    for (let index = 0; index < 8; index++) {
      const angle = (index / 8) * Math.PI * 2 + 0.39
      const radius = 37
      const group = new THREE.Group()
      group.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius)
      group.rotation.y = -angle + Math.PI / 2

      const base = new THREE.Mesh(
        new THREE.BoxGeometry(4.8, 2.2, 2.3),
        new THREE.MeshStandardMaterial({ color: index % 2 ? '#8f8b7d' : '#aaa69a', roughness: 0.76, metalness: 0.05 })
      )
      base.position.y = 1.1
      base.castShadow = true
      base.receiveShadow = true
      group.add(base)

      const shopWindow = new THREE.Mesh(
        new THREE.BoxGeometry(3.25, 1.25, 0.055),
        new THREE.MeshStandardMaterial({
          color: '#c9b06c',
          emissive: '#d69d42',
          emissiveIntensity: 1.8,
          roughness: 0.18,
          metalness: 0.12,
        })
      )
      shopWindow.position.set(0, 0.95, 1.18)
      shopWindow.name = 'shop-window'
      group.add(shopWindow)
      this.nightLights.push(shopWindow)

      const canopy = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, 0.16, 0.72),
        new THREE.MeshStandardMaterial({ color: '#262821', roughness: 0.4, metalness: 0.45 })
      )
      canopy.position.set(0, 1.72, 1.42)
      canopy.castShadow = true
      group.add(canopy)

      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.38, 0.05),
        new THREE.MeshStandardMaterial({
          color: '#e3d2a5',
          emissive: '#c6a45f',
          emissiveIntensity: 1.2,
          roughness: 0.3,
        })
      )
      sign.position.set(0, 1.9, 1.19)
      sign.name = 'shop-sign'
      group.add(sign)
      this.nightLights.push(sign)

      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(3.9, 0.08, 0.8),
        new THREE.MeshStandardMaterial({ color: index % 2 ? '#b3a073' : '#8c5e48', roughness: 0.65 })
      )
      awning.position.set(0, 1.42, 1.58)
      awning.rotation.x = -0.18
      group.add(awning)

      void shopNames
      this.world.add(group)
    }
  }

  private buildGreenery() {
    const lawnMaterial = new THREE.MeshStandardMaterial({ color: '#31482f', roughness: 0.88, metalness: 0.01 })
    const grassMaterial = new THREE.MeshStandardMaterial({ color: '#3f5d37', roughness: 0.9 })
    const trunkMaterial = new THREE.MeshStandardMaterial({ color: '#4f3d2b', roughness: 0.82 })

    for (let ring = 0; ring < 3; ring++) {
      const radius = 8.5 + ring * 5.8
      const lawn = new THREE.Mesh(
        new THREE.RingGeometry(ring === 0 ? 3.6 : radius - 2.2, radius, 64),
        lawnMaterial,
      )
      lawn.rotation.x = -Math.PI / 2
      lawn.position.y = -0.34
      lawn.receiveShadow = true
      this.world.add(lawn)
    }

    for (let index = 0; index < 18; index++) {
      const angle = (index / 18) * Math.PI * 2
      const radius = index % 3 === 0 ? 13 : (index % 2 === 0 ? 18 : 24)
      const tree = new THREE.Group()
      tree.position.set(Math.cos(angle) * radius, -0.25, Math.sin(angle) * radius)

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.3, 8), trunkMaterial)
      trunk.position.y = 0.65
      trunk.castShadow = true
      tree.add(trunk)

      for (let crown = 0; crown < 3; crown++) {
        const foliage = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.72 - crown * 0.08, 1),
          grassMaterial,
        )
        foliage.position.set(
          (crown - 1) * 0.38,
          1.45 + (crown % 2) * 0.18,
          (crown - 1) * 0.12,
        )
        foliage.castShadow = true
        foliage.receiveShadow = true
        tree.add(foliage)
      }
      this.world.add(tree)
    }

    for (let index = 0; index < 10; index++) {
      const angle = (index / 10) * Math.PI * 2
      const shrub = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 12, 8),
        new THREE.MeshStandardMaterial({ color: index % 2 ? '#587247' : '#6a8151', roughness: 0.92 }),
      )
      shrub.scale.y = 0.65
      shrub.position.set(Math.cos(angle) * 29, 0.18, Math.sin(angle) * 29)
      shrub.castShadow = true
      this.world.add(shrub)
    }
  }

  private buildSky() {
    const starsGeometry = new THREE.BufferGeometry()
    const positions: number[] = []
    for (let index = 0; index < 220; index++) {
      const azimuth = Math.random() * Math.PI * 2
      const elevation = 0.25 + Math.random() * 0.72
      const radius = 70 + Math.random() * 20
      positions.push(
        Math.cos(azimuth) * radius,
        elevation * radius,
        Math.sin(azimuth) * radius,
      )
    }
    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    this.stars = new THREE.Points(
      starsGeometry,
      new THREE.PointsMaterial({ color: '#dfe9ff', size: 0.32, transparent: true, opacity: 0.9, sizeAttenuation: true })
    )
    this.scene.add(this.stars)

    this.celestial = new THREE.Mesh(
      new THREE.SphereGeometry(3.2, 32, 32),
      new THREE.MeshBasicMaterial({ color: '#e8efff' })
    )
    this.celestial.position.set(-28, 38, -30)
    this.scene.add(this.celestial)
  }

  setTimeMode(night: boolean) {
    this.isNight = night
    const background = night ? new THREE.Color('#08101d') : new THREE.Color('#86b5d8')
    this.scene.background = background
    gsap.to(this.scene.background as THREE.Color, {
      r: background.r,
      g: background.g,
      b: background.b,
      duration: 1.2,
      ease: 'power2.inOut',
    })

    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.set(night ? '#09101a' : '#86b5d0')
      this.scene.fog.density = night ? 0.012 : 0.006
      gsap.to(this.scene.fog.color, {
        r: night ? 0.035 : 0.52,
        g: night ? 0.055 : 0.70,
        b: night ? 0.09 : 0.82,
        duration: 1.2,
      })
      this.scene.fog.density = night ? 0.012 : 0.006
    }

    gsap.to(this.hemisphere, { intensity: night ? 0.85 : 2.35, duration: 1.2 })
    this.hemisphere.intensity = night ? 0.85 : 2.35
    gsap.to(this.keyLight, {
      intensity: night ? 1.1 : 4.2,
      duration: 1.2,
    })
    this.keyLight.intensity = night ? 1.1 : 4.2
    this.keyLight.color.set(night ? '#c8d9ff' : '#fff2ca')
    this.hemisphere.color.set(night ? '#62799a' : '#d8efff')
    this.hemisphere.groundColor.set(night ? '#11151a' : '#b1a98f')

    if (this.celestial) {
      const celestialMaterial = this.celestial.material as THREE.MeshBasicMaterial
      if (night) {
        this.celestial.scale.setScalar(1)
        this.celestial.position.set(-28, 38, -30)
        celestialMaterial.color.set('#e8efff')
      } else {
        this.celestial.scale.setScalar(1.75)
        this.celestial.position.set(2, 46, -42)
        celestialMaterial.color.set('#ffd66b')
      }
      gsap.to(this.celestial.position, {
        x: night ? -28 : 2,
        y: night ? 38 : 46,
        z: night ? -30 : -42,
        duration: 1.2,
      })
      gsap.to(this.celestial.scale, {
        x: night ? 1 : 1.75,
        y: night ? 1 : 1.75,
        z: night ? 1 : 1.75,
        duration: 1.2,
      })
      gsap.to(celestialMaterial.color, {
        r: night ? 0.91 : 1,
        g: night ? 0.94 : 0.84,
        b: night ? 1 : 0.42,
        duration: 1.2,
      })
    }

    if (this.stars) {
      const starMaterial = this.stars.material as THREE.PointsMaterial
      starMaterial.opacity = night ? 0.9 : 0
      gsap.to(starMaterial, { opacity: night ? 0.9 : 0, duration: 1.2 })
    }

    this.nightLights.forEach((light) => {
      if (light instanceof THREE.Mesh) {
        const material = light.material as THREE.MeshStandardMaterial
        const boost = light.userData.emissiveBoost ?? 1.8
        material.emissiveIntensity = night ? boost : 0
        gsap.to(material, {
          emissiveIntensity: night ? boost : 0,
          duration: 1.2,
        })
      } else if (light instanceof THREE.PointLight) {
        gsap.to(light, { intensity: night ? 3.5 : 0, distance: night ? 8 : 0, duration: 1.2 })
      }
    })
  }

  private clearExhibits() {
    this.interactive.forEach((object) => this.world.remove(object))
    this.interactive = []
  }

  private makeBuilding(property: Property, position: THREE.Vector3, scale = 1) {
    if (property.id === 'almina-tower') {
      this.makeAlminaTower(property, position, scale)
      return
    }
    if (property.type === 'Apartment') {
      this.makeGenericTower(property, position, scale)
      return
    }
    const group = new THREE.Group()
    group.position.copy(position)
    group.userData.propertyId = property.id

    const concrete = new THREE.MeshStandardMaterial({ color: '#a9a79e', roughness: 0.82, metalness: 0.05 })
    const dark = new THREE.MeshStandardMaterial({ color: '#22241f', roughness: 0.25, metalness: 0.5 })
    const glass = new THREE.MeshStandardMaterial({ color: '#5c6967', roughness: 0.12, metalness: 0.22, transparent: true, opacity: 0.78 })
    const accent = new THREE.MeshStandardMaterial({ color: property.accent, roughness: 0.35, metalness: 0.5 })

    const floors = property.type === 'Villa' ? 2 : property.type === 'Commercial' ? 3 : 5
    const width = 3.2 * scale
    const depth = 2.4 * scale
    for (let floor = 0; floor < floors; floor++) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(width + 0.18, 0.16, depth + 0.18), dark)
      slab.position.y = floor * 1.55 * scale
      slab.castShadow = true
      slab.receiveShadow = true
      group.add(slab)

      const core = new THREE.Mesh(new THREE.BoxGeometry(width, 1.38 * scale, depth), floor % 2 ? glass : concrete)
      core.position.y = floor * 1.55 * scale + 0.77 * scale
      core.castShadow = true
      core.receiveShadow = true
      core.userData.propertyId = property.id
      group.add(core)

      for (let side = -1; side <= 1; side += 2) {
        const window = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.7, 0.55 * scale), accent)
        window.position.set(side * width * 0.24, floor * 1.55 * scale + 0.82 * scale, depth / 2 + 0.012)
        window.userData.propertyId = property.id
        group.add(window)
      }
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.22, depth + 0.5), accent)
    roof.position.y = floors * 1.55 * scale
    roof.castShadow = true
    group.add(roof)

    this.world.add(group)
    this.interactive.push(group)
    group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) child.userData.propertyId = property.id
    })
  }

  private makeGenericTower(property: Property, position: THREE.Vector3, scale = 1) {
    const group = new THREE.Group()
    group.position.copy(position)
    group.userData.propertyId = property.id

    const facade = new THREE.MeshStandardMaterial({
      color: property.id === 'sentinel-penthouse' ? '#9da5a1' : '#747f7d',
      roughness: 0.18,
      metalness: 0.48,
      transparent: true,
      opacity: 0.88,
    })
    const concrete = new THREE.MeshStandardMaterial({ color: '#bbb7aa', roughness: 0.62, metalness: 0.08 })
    const stone = new THREE.MeshStandardMaterial({ color: '#8e897d', roughness: 0.7, metalness: 0.12 })
    const metal = new THREE.MeshStandardMaterial({ color: '#b3a176', roughness: 0.32, metalness: 0.68 })

    const floors = property.id === 'sentinel-penthouse' ? 16 : 12
    const width = 3.15 * scale
    const depth = 2.55 * scale
    const floorHeight = 0.72 * scale

    const podium = new THREE.Mesh(new THREE.BoxGeometry(width + 1.2 * scale, 1.15 * scale, depth + 1 * scale), concrete)
    podium.position.y = 0.575 * scale
    podium.castShadow = true
    podium.receiveShadow = true
    group.add(podium)

    const tower = new THREE.Mesh(new THREE.BoxGeometry(width, floors * floorHeight, depth), facade)
    tower.position.y = 1.15 * scale + (floors * floorHeight) / 2
    tower.castShadow = true
    tower.receiveShadow = true
    group.add(tower)

    for (let floor = 0; floor < floors; floor++) {
      const y = 1.15 * scale + floor * floorHeight + floorHeight / 2
      const slab = new THREE.Mesh(new THREE.BoxGeometry(width + 0.24 * scale, 0.055 * scale, depth + 0.24 * scale), stone)
      slab.position.y = y - 0.32 * scale
      slab.castShadow = true
      group.add(slab)

      for (let column = -2; column <= 2; column++) {
        const windowMaterial = new THREE.MeshStandardMaterial({
          color: '#e2d39f',
          emissive: '#ffd989',
          emissiveIntensity: 0,
          roughness: 0.15,
          metalness: 0.45,
        })
        const window = new THREE.Mesh(
          new THREE.BoxGeometry(0.42 * scale, 0.38 * scale, 0.025 * scale),
          windowMaterial,
        )
        window.position.set(column * 0.56 * scale, y, depth / 2 + 0.025 * scale)
        window.userData.emissiveBoost = 4.8
        this.nightLights.push(window)
        group.add(window)
      }

      if (floor % 4 === 1) {
        const balcony = new THREE.Mesh(new THREE.BoxGeometry(width + 0.55 * scale, 0.08 * scale, 0.48 * scale), metal)
        balcony.position.set(0, y - 0.12 * scale, depth / 2 + 0.28 * scale)
        balcony.castShadow = true
        group.add(balcony)
      }
    }

    const entrance = new THREE.Mesh(new THREE.BoxGeometry(1.35 * scale, 1.05 * scale, 0.08 * scale), concrete)
    entrance.position.set(0, 0.68 * scale, depth / 2 + 0.52 * scale)
    group.add(entrance)

    const crown = new THREE.Mesh(new THREE.BoxGeometry(width + 0.45 * scale, 0.48 * scale, depth + 0.45 * scale), metal)
    crown.position.y = 1.15 * scale + floors * floorHeight + 0.24 * scale
    crown.castShadow = true
    group.add(crown)

    this.world.add(group)
    this.interactive.push(group)
    group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) child.userData.propertyId = property.id
    })
  }

  private makeAlminaTower(property: Property, position: THREE.Vector3, scale = 1) {
    const group = new THREE.Group()
    group.position.copy(position)
    group.userData.propertyId = property.id

    const concrete = new THREE.MeshStandardMaterial({ color: '#d5d1c4', roughness: 0.68, metalness: 0.08 })
    const stone = new THREE.MeshStandardMaterial({ color: '#aaa99f', roughness: 0.8, metalness: 0.05 })
    const glass = new THREE.MeshStandardMaterial({
      color: '#50708a',
      roughness: 0.12,
      metalness: 0.38,
      transparent: true,
      opacity: 0.82,
    })
    const darkGlass = new THREE.MeshStandardMaterial({
      color: '#1e3038',
      roughness: 0.1,
      metalness: 0.5,
      transparent: true,
      opacity: 0.88,
    })
    const metal = new THREE.MeshStandardMaterial({ color: '#c9b48a', roughness: 0.24, metalness: 0.72 })
    const warmLight = new THREE.MeshStandardMaterial({
      color: '#d9cda8',
      emissive: '#d9cda8',
      emissiveIntensity: 0.65,
      roughness: 0.3,
    })

    // Podium and covered tower entrance.
    const podium = new THREE.Mesh(new THREE.BoxGeometry(5.4 * scale, 2.1 * scale, 4.2 * scale), concrete)
    podium.position.y = 1.05 * scale
    podium.castShadow = true
    podium.receiveShadow = true
    group.add(podium)

    const entrance = new THREE.Mesh(new THREE.BoxGeometry(2.25 * scale, 1.55 * scale, 0.12 * scale), darkGlass)
    entrance.position.set(0, 0.95 * scale, 2.16 * scale)
    group.add(entrance)

    for (let bay = -2; bay <= 2; bay++) {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.055 * scale, 1.7 * scale, 0.08 * scale), metal)
      mullion.position.set(bay * 0.42 * scale, 0.95 * scale, 2.23 * scale)
      group.add(mullion)
    }

    // Curved residential tower with real facade layers.
    const towerWidth = 3.55 * scale
    const towerDepth = 2.75 * scale
    const towerHeight = 10.8 * scale
    const towerCore = new THREE.Mesh(new THREE.BoxGeometry(towerWidth, towerHeight, towerDepth), concrete)
    towerCore.position.y = 2.1 * scale + towerHeight / 2
    towerCore.castShadow = true
    towerCore.receiveShadow = true
    group.add(towerCore)

    const frontFrame = new THREE.Mesh(new THREE.BoxGeometry(towerWidth + 0.16 * scale, towerHeight + 0.18 * scale, 0.11 * scale), stone)
    frontFrame.position.set(0, towerCore.position.y, towerDepth / 2 + 0.02 * scale)
    group.add(frontFrame)

    const glassFront = new THREE.Mesh(new THREE.BoxGeometry(towerWidth - 0.24 * scale, towerHeight - 0.32 * scale, 0.14 * scale), glass)
    glassFront.position.set(0, towerCore.position.y, towerDepth / 2 + 0.09 * scale)
    glassFront.receiveShadow = true
    group.add(glassFront)

    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.14 * scale, towerHeight - 0.32 * scale, towerDepth - 0.24 * scale), darkGlass)
    sideGlass.position.set(towerWidth / 2 + 0.02 * scale, towerCore.position.y, 0)
    group.add(sideGlass)

    const floors = 18
    for (let floor = 0; floor < floors; floor++) {
      const y = 2.35 * scale + floor * 0.58 * scale
      if (floor % 3 === 0) {
        const balcony = new THREE.Mesh(new THREE.BoxGeometry(towerWidth + 0.65 * scale, 0.09 * scale, 0.48 * scale), metal)
        balcony.position.set(0, y, towerDepth / 2 + 0.32 * scale)
        balcony.castShadow = true
        group.add(balcony)

        const railing = new THREE.Mesh(new THREE.BoxGeometry(towerWidth + 0.5 * scale, 0.16 * scale, 0.025 * scale), glass)
        railing.position.set(0, y + 0.16 * scale, towerDepth / 2 + 0.54 * scale)
        group.add(railing)
      }

      const slab = new THREE.Mesh(new THREE.BoxGeometry(towerWidth + 0.26 * scale, 0.035 * scale, towerDepth + 0.3 * scale), stone)
      slab.position.y = y - 0.02 * scale
      group.add(slab)

      for (let windowIndex = -2; windowIndex <= 2; windowIndex++) {
        const windowMesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.48 * scale, 0.31 * scale, 0.025 * scale),
          warmLight,
        )
        windowMesh.position.set(windowIndex * 0.62 * scale, y + 0.28 * scale, towerDepth / 2 + 0.13 * scale)
        windowMesh.userData.emissiveBoost = 5.2
        this.nightLights.push(windowMesh)
        group.add(windowMesh)
      }
    }

    const crown = new THREE.Mesh(new THREE.BoxGeometry(towerWidth + 0.9 * scale, 0.7 * scale, towerDepth + 0.7 * scale), concrete)
    crown.position.y = 2.1 * scale + towerHeight + 0.35 * scale
    crown.castShadow = true
    group.add(crown)

    const roofBand = new THREE.Mesh(new THREE.BoxGeometry(towerWidth + 1.08 * scale, 0.12 * scale, towerDepth + 1.08 * scale), metal)
    roofBand.position.y = crown.position.y + 0.42 * scale
    group.add(roofBand)

    // Ground-level leisure podium and pool visible from the street.
    const pool = new THREE.Mesh(
      new THREE.BoxGeometry(2.8 * scale, 0.06 * scale, 1.1 * scale),
      new THREE.MeshPhysicalMaterial({ color: '#74aeba', roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.82 }),
    )
    pool.position.set(-2.7 * scale, 0.16 * scale, 1.15 * scale)
    pool.receiveShadow = true
    group.add(pool)

    const poolEdge = new THREE.Mesh(new THREE.BoxGeometry(3.05 * scale, 0.08 * scale, 1.35 * scale), stone)
    poolEdge.position.set(-2.7 * scale, 0.1 * scale, 1.15 * scale)
    group.add(poolEdge)

    const gym = new THREE.Mesh(new THREE.BoxGeometry(1.55 * scale, 1.15 * scale, 1.25 * scale), glass)
    gym.position.set(3.45 * scale, 0.7 * scale, 0.9 * scale)
    gym.castShadow = true
    group.add(gym)

    this.world.add(group)
    this.interactive.push(group)
    group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) child.userData.propertyId = property.id
    })
  }

  setScene(path: string) {
    this.clearExhibits()
    const destinations: Record<string, [number, number, number]> = {
      '/': [18, 12, 34],
      '/discover': [0, 14, 27],
      '/favorites': [-12, 10, 24],
      '/compare': [0, 10, 20],
      '/tours': [14, 9, 22],
      '/about': [-16, 11, 26],
      '/contact': [12, 10, 24],
    }
    const target: [number, number, number] = destinations[path] ?? [18, 12, 34]
    gsap.to(this.camera.position, { x: target[0], y: target[1], z: target[2], duration: 1.5, ease: 'power3.inOut' })

    const data = propertiesData as Property[]
    if (path === '/' || path === '/discover' || path === '/tours') {
      data.slice(0, path === '/tours' ? 6 : 8).forEach((property, index) => {
        const angle = (index / 8) * Math.PI * 2
        const radius = path === '/' ? 18 : 14
        const buildingScale = property.id === 'almina-tower'
          ? (path === '/' ? 1.05 : 0.92)
          : (path === '/' ? 0.8 : 0.62)
        this.makeBuilding(property, new THREE.Vector3(Math.cos(angle) * radius, 0.6, Math.sin(angle) * radius), buildingScale)
      })
    } else if (path === '/compare') {
      data.slice(0, 3).forEach((property, index) => this.makeBuilding(property, new THREE.Vector3((index - 1) * 8, 0.6, 0), 0.75))
    } else if (path === '/favorites') {
      data.slice(0, 4).forEach((property, index) => this.makeBuilding(property, new THREE.Vector3((index - 1.5) * 7, 0.6, 0), 0.55))
    } else {
      data.slice(0, 5).forEach((property, index) => {
        this.makeBuilding(property, new THREE.Vector3((index - 2) * 6.5, 0.6, -4 + (index % 2) * 5), 0.5)
      })
    }
  }

  onProperty(callback: (id: string) => void) { this.propertyCallback = callback }

  private pointerMove = (event: PointerEvent) => {
    const rect = this.renderer.domElement.getBoundingClientRect()
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  }

  private click = () => {
    this.raycaster.setFromCamera(this.pointer, this.camera)
    const hits = this.raycaster.intersectObjects(this.world.children, true)
    const hit = hits.find((item) => item.object.userData.propertyId)
    if (hit?.object.userData.propertyId) this.propertyCallback?.(String(hit.object.userData.propertyId))
  }

  private resize = () => {
    const width = this.host.clientWidth
    const height = this.host.clientHeight
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(width, height, false)
  }

  private animate = () => {
    if (this.disposed) return
    this.frame = requestAnimationFrame(this.animate)
    const elapsed = this.clock.getElapsedTime()
    this.world.children.forEach((object) => {
      if (object instanceof THREE.Group) object.position.y = 0.6 + Math.sin(elapsed * 0.35 + object.position.x) * 0.06
    })
    this.controls.update()
    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    this.disposed = true
    cancelAnimationFrame(this.frame)
    window.removeEventListener('resize', this.resize)
    this.controls.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}
