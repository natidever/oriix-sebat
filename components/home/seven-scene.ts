import * as THREE from 'three'
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { GLYPH_BOX, GLYPH_PATH } from './glyph'

const PLATES = 7
/** Plate 0 is frontmost. The human plate sits at the heart, three agents either side. */
export const CORE = 3
const HEIGHT = 4
const DEPTH = 0.2
const BEVEL = 0.014

export type SevenScene = {
  /** 0 = closed sculpture, 1 = fully pulled apart */
  setOpen: (value: number) => void
  /** index of the plate being introduced, or null */
  setActive: (plate: number | null) => void
  setPointer: (x: number, y: number) => void
  setRunning: (running: boolean) => void
  dispose: () => void
}

function glyphShapes() {
  const s = HEIGHT / GLYPH_BOX.height
  const px = (v: number) => (v - GLYPH_BOX.x - GLYPH_BOX.width / 2) * s
  const py = (v: number) => -(v - GLYPH_BOX.y - GLYPH_BOX.height / 2) * s

  return GLYPH_PATH.split('Z')
    .filter(Boolean)
    .map((contour) => {
      const shape = new THREE.Shape()
      for (const [, command, args] of contour.matchAll(/([MLQ])([^MLQ]+)/g)) {
        const n = (args.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)
        if (command === 'M') shape.moveTo(px(n[0]), py(n[1]))
        else if (command === 'L') shape.lineTo(px(n[0]), py(n[1]))
        else shape.quadraticCurveTo(px(n[0]), py(n[1]), px(n[2]), py(n[3]))
      }
      shape.closePath()
      return shape
    })
}

/** Fine horizontal streaks, so flat faces read as brushed metal. */
function brushedTexture() {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#9a9a9a'
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 5200; i++) {
    const shade = 95 + Math.random() * 130
    ctx.fillStyle = `rgba(${shade},${shade},${shade},0.16)`
    ctx.fillRect(Math.random() * size - 120, Math.random() * size, 60 + Math.random() * 340, 1)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(0.4, 0.55)
  texture.anisotropy = 8
  return texture
}

function floorFade() {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, '#fff')
  g.addColorStop(0.35, '#999')
  g.addColorStop(1, '#000')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return new THREE.CanvasTexture(canvas)
}

/** A photographer's light tent: a dark room with a few long softboxes. */
function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene()
  const disposables: { dispose: () => void }[] = []
  const add = (geometry: THREE.BufferGeometry, color: number, power: number, side: THREE.Side = THREE.DoubleSide) => {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side })
    const mesh = new THREE.Mesh(geometry, material)
    disposables.push(geometry, material)
    room.add(mesh)
    return mesh
  }
  add(new THREE.SphereGeometry(20, 32, 16), 0x2a2c30, 0.32, THREE.BackSide)

  const softbox = (w: number, h: number, power: number, x: number, y: number, z: number, tint = 0xf2f5ff) => {
    const panel = add(new THREE.PlaneGeometry(w, h), tint, power)
    panel.position.set(x, y, z)
    panel.lookAt(0, 0, 0)
  }
  softbox(14, 3, 9, 0, 13, 3)
  softbox(1.6, 16, 12, -13, 2, 3)
  softbox(5, 12, 2.4, 12, 1, 7)
  softbox(1, 14, 10, 9, 2, -11)
  // What the faces see once the stack is open and turned further away.
  softbox(9, 9, 1.5, -13, 3, -6)
  softbox(12, 1.2, 4, -3, 4, 14)

  const pmrem = new THREE.PMREMGenerator(renderer)
  const target = pmrem.fromScene(room, 0.025)
  pmrem.dispose()
  disposables.forEach((d) => d.dispose())
  return target
}

export function createSevenScene(canvas: HTMLCanvasElement, { still }: { still: boolean }): SevenScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap

  const scene = new THREE.Scene()
  const environment = studioEnvironment(renderer)
  scene.environment = environment.texture

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60)

  // Plates ------------------------------------------------------------------
  const extruded = new THREE.ExtrudeGeometry(glyphShapes(), {
    depth: DEPTH - BEVEL * 2,
    bevelEnabled: true,
    bevelSize: BEVEL,
    bevelOffset: -BEVEL,
    bevelThickness: BEVEL,
    bevelSegments: 3,
    curveSegments: 28,
  })
  extruded.translate(0, 0, -(DEPTH - BEVEL * 2) / 2)
  const geometry = toCreasedNormals(extruded, 0.45)
  extruded.dispose()

  const brushed = brushedTexture()
  const cold = new THREE.Color(0x34373b)
  const lit = new THREE.Color(0xe2e6ea)
  const dim = new THREE.Color(0x4b4f55)

  const rig = new THREE.Group()
  scene.add(rig)

  const plates = Array.from({ length: PLATES }, (_, i) => {
    const core = i === CORE
    const material = core
      ? new THREE.MeshPhysicalMaterial({
          color: 0xff4315,
          emissive: 0xff2c05,
          emissiveIntensity: 0.55,
          roughness: 0.42,
          metalness: 0.1,
          clearcoat: 0.5,
          clearcoatRoughness: 0.3,
        })
      : new THREE.MeshPhysicalMaterial({
          color: cold.clone(),
          metalness: 1,
          roughness: 0.52,
          roughnessMap: brushed,
          bumpMap: brushed,
          bumpScale: 0.35,
          clearcoat: 0.25,
          clearcoatRoughness: 0.35,
        })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.castShadow = mesh.receiveShadow = true
    rig.add(mesh)
    return { mesh, material, core, lift: 0, z: 0, turn: 0 }
  })

  // Heat leaking out either side of the core plate: points while the gaps are
  // hairline, one-way area lights once the neighbours stand clear.
  RectAreaLightUniformsLib.init()
  const heat = [-1, 1].map((side) => {
    const seam = new THREE.PointLight(0xff4a14, 0, 5, 1.6)
    const glow = new THREE.RectAreaLight(0xff4a14, 0, 1.7, 3.4)
    glow.rotation.y = side > 0 ? Math.PI : 0
    rig.add(seam)
    plates[CORE].mesh.add(glow) // turns with the plate, so it never cuts through it
    return { side, seam, glow }
  })

  // Floor -------------------------------------------------------------------
  const fade = floorFade()
  const floorGeometry = new THREE.PlaneGeometry(26, 26)
  const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0x2b2d30,
    roughness: 0.75,
    metalness: 0.2,
    envMapIntensity: 0.25,
    alphaMap: fade,
    transparent: true,
    depthWrite: false,
  })
  const floor = new THREE.Mesh(floorGeometry, floorMaterial)
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)

  const key = new THREE.SpotLight(0xf4f7ff, 260, 30, 0.5, 0.9, 1.9)
  key.position.set(-5, 8, 7)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.radius = 5
  key.shadow.bias = -0.0006
  key.shadow.normalBias = 0.02
  scene.add(key, key.target)

  const rim = new THREE.DirectionalLight(0xdfe6f2, 1.6)
  rim.position.set(6, 3, -5)
  scene.add(rim)

  // State -------------------------------------------------------------------
  let open = 0
  let active: number | null = null
  const pointer = { x: 0, y: 0 }
  const now = { open: 0, px: 0, py: 0, intro: still ? 1 : 0, solo: 0 }
  let portrait = false
  let running = false
  let frame = 0
  let last = 0
  let clock = 0

  const damp = (from: number, to: number, speed: number, dt: number) =>
    still ? to : THREE.MathUtils.damp(from, to, speed, dt)
  const { lerp } = THREE.MathUtils

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    portrait = camera.aspect < 0.85
    camera.updateProjectionMatrix()
    if (!running || still) render(0)
  }

  function render(dt: number) {
    clock += dt
    now.intro = still ? 1 : Math.min(1, now.intro + dt / 1.9)
    const settle = 1 - Math.pow(1 - now.intro, 4)

    now.open = damp(now.open, open, 5, dt)
    now.px = damp(now.px, pointer.x, 3, dt)
    now.py = damp(now.py, pointer.y, 3, dt)
    now.solo = damp(now.solo, active === CORE ? 1 : 0, 3.5, dt)

    const o = now.open * now.open * (3 - 2 * now.open)
    const solo = now.solo * o
    const drift = still ? 0 : Math.sin(clock * 0.35) * 0.06

    // Narrow landscape windows get a proportionally smaller sculpture.
    const fit = portrait ? 1 : Math.min(1, camera.aspect / 1.45)
    const closedScale = portrait ? Math.min(0.56, camera.aspect * 1.18) : fit
    const openScale = portrait ? camera.aspect * 0.8 : 0.82 * fit
    rig.scale.setScalar(lerp(closedScale, openScale, o))
    rig.position.x = lerp(0, portrait ? 0 : 1.35 * fit, o)
    rig.position.y = lerp(portrait ? 0.38 : 0.12, portrait ? 0.6 : 0.1, o)
    rig.rotation.y = lerp(-0.62, portrait ? -1.12 : -0.98, o) + now.px * lerp(0.28, 0.1, o) + drift * (1 - o * 0.6) - (1 - settle) * 1.1

    const closedPitch = DEPTH + 0.045
    const pitch = lerp(closedPitch, 0.98, o) + (1 - settle) * 1.3

    plates.forEach((plate, i) => {
      const isActive = active === i && o > 0.3
      const wantLift = isActive ? (plate.core ? 0.12 : 0.62) : 0
      plate.lift = damp(plate.lift, wantLift, 6, dt)

      const offset = CORE - i
      const spreadAway = offset === 0 ? 0 : Math.sign(offset) * solo * (portrait ? 0.3 : 0.75)
      plate.mesh.position.z = offset * pitch + spreadAway
      plate.mesh.position.y = plate.lift
      plate.turn = damp(plate.turn, plate.core ? solo * 0.62 : 0, 5, dt)
      plate.mesh.rotation.y = plate.turn

      if (!plate.core) {
        const target = isActive ? lit : o > 0.5 ? dim : cold
        plate.material.color.lerp(target, still ? 1 : 1 - Math.exp(-6 * dt))
      } else {
        const breathe = still ? 0 : Math.sin(clock * 1.3) * 0.05
        plate.material.emissiveIntensity = lerp(0.6, 0.34, o) + solo * 0.3 + breathe
      }
    })

    heat.forEach(({ side, seam, glow }) => {
      seam.position.set(0, 0.2, side * DEPTH * 0.75)
      seam.intensity = 5 * (1 - o) * settle
      glow.position.set(0, 0, side * (DEPTH * 0.55))
      glow.intensity = (2.6 + solo * 2.4) * o
    })

    const scale = rig.scale.x
    floor.position.set(rig.position.x, rig.position.y - (HEIGHT / 2 + 0.06) * scale, 0)
    floorMaterial.opacity = 0.9 * settle
    key.target.position.copy(rig.position)
    key.position.set(rig.position.x - 5, 8, 7)

    camera.position.set(now.px * 0.25, lerp(1.6, portrait ? 1.7 : 2.3, o) - now.py * 0.5, 10.3)
    camera.lookAt(0, 0, 0)
    renderer.render(scene, camera)
  }

  function tick(time: number) {
    if (!running) return
    const dt = Math.min(0.05, (time - last) / 1000)
    last = time
    render(dt)
    frame = requestAnimationFrame(tick)
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  const poke = () => still && render(0)

  return {
    setOpen(value) {
      open = still ? Math.round(value) : value
      poke()
    },
    setActive(plate) {
      if (active === plate) return
      active = plate
      poke()
    },
    setPointer(x, y) {
      if (still) return
      pointer.x = x
      pointer.y = y
    },
    setRunning(value) {
      if (still || running === value) return
      running = value
      cancelAnimationFrame(frame)
      if (running) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    },
    dispose() {
      running = false
      cancelAnimationFrame(frame)
      observer.disconnect()
      geometry.dispose()
      plates.forEach((p) => p.material.dispose())
      floorGeometry.dispose()
      floorMaterial.dispose()
      brushed.dispose()
      fade.dispose()
      environment.dispose()
      key.shadow.map?.dispose()
      renderer.dispose()
    },
  }
}
