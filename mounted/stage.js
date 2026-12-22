import { Scene, PerspectiveCamera, WebGLRenderer } from '../vendor/three/three.module.min.js'
import { V, bake, light } from './armor.js'
import { makeRider, poseRider, moonScythe } from './rider.js'
import { steed, gallop } from './horse.js'
import { makeFoe } from './enemy.js'
import { direct, ramp, contact, ease } from './director.js'
import { background, foreground } from './effects.js'

// Edit the longer motion tracks down to the 19.5 s in-game cut. The start
// and end of each interval are seconds on the rig's own clock.
const edit = [
  [0, 0.65, 3.85],
  [1250, 4.83, 7.18],
  [3000, 8.77, 11.13],
  [4500, 11.28, 14.32],
  [6500, 15.65, 18.45],
  [8000, 18.47, 22.2],
  [10000, 22.2, 24.42],
  [11300, 24.67, 26.15],
  [12100, 26.23, 28.14],
  [12600, 28.82, contact],
  [13000, contact, 30.14],
  [14400, 30.14, 31.47],
  [15250, 31.47, 34.4],
  [17000, 39.77, 44],
]
export function directCut(ms) {
  const i = edit.findLastIndex(([start]) => ms >= start)
  const [start, from, to] = edit[i]
  const end = edit[i + 1]?.[0] ?? 19500
  // Hang for a breath with the crescent just over the target, then drive
  // the edge through it in the final 80 ms.
  if (start === 12600) {
    if (ms < 12800) return direct(from + 0.104 * ramp(ms, start, 12800))
    return direct(28.924 + (contact - 28.924) * ramp(ms, 12920, 13000))
  }
  return direct(from + (to - from) * ramp(ms, start, end))
}

async function loadSkies() {
  const textures = {}
  await Promise.all(
    ['storm', 'dawn', 'dust', 'flame', 'terrain'].map(async (name) => {
      const img = new Image()
      img.src = new URL('../assets/spells/mounted/' + name + '.webp', import.meta.url).href
      await img.decode()
      textures[name] = img
    }),
  )
  return textures
}

export async function createStage({ gear, foe }, signal) {
  const canvas = document.createElement('canvas')
  if (!canvas.getContext('webgl2', { alpha: true, antialias: true })) return
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  const scene = new Scene()
  const camera = new PerspectiveCamera(36, 16 / 9, 0.067, 160)
  renderer.setSize(960, 540, false)
  signal.addEventListener(
    'abort',
    () => {
      scene.traverse((node) => {
        if (!node.isMesh) return
        node.geometry.dispose()
        node.material.map?.dispose()
        node.material.dispose()
      })
      renderer.dispose()
      renderer.forceContextLoss()
    },
    { once: true },
  )
  const skies = await loadSkies()
  if (signal.aborted) return
  const actor = makeRider(scene, gear)
  const horse = steed(scene)
  const sword = moonScythe(actor.chest)
  const target = makeFoe(scene, foe)
  bake(scene)

  function screen(node, x, y, z) {
    const p = node.localToWorld(V(x, y, z)).project(camera)
    return [(1 + p.x) * 640, (1 - p.y) * 360]
  }

  // Only reduce model resolution after sustained frame drops. Text and
  // effects stay at full resolution, including the final calligraphy.
  let previousTime = 0
  let slowFrames = 0
  function draw(c, ms) {
    if (canvas.width === 960) {
      slowFrames = ms - previousTime > 55 ? slowFrames + 1 : 0
      previousTime = ms
      if (slowFrames === 5) renderer.setSize(640, 360, false)
    }
    if (renderer.getContext().isContextLost()) throw Error('WebGL context lost')
    const d =
      !target && ms >= 11300 && ms < 12100 ? direct(22.2 + 0.48 * ramp(ms, 11300, 12100)) : directCut(ms)
    const { shot, t, u, pose, camera: cam } = d
    actor.root.visible = ![9, 17, 23].includes(shot)
    horse.root.visible = shot < 8 || shot === 25
    horse.root.position.set(...d.mount)
    horse.root.rotation.x = shot === 25 ? 0 : d.pitch
    horse.root.rotation.y = shot === 25 ? -0.061 : 0
    gallop(horse, d.gait, shot === 25 ? 0 : d.rear, shot === 25 ? 0 : d.fly)
    if (shot === 5) {
      horse.neck.rotation.x += 0.466
      horse.skull.rotation.x -= 0.262
    }
    actor.root.position.set(...d.rider)
    poseRider(actor, sword, pose)
    actor.cape.forEach((strip, i) => {
      strip.rotation.set(
        0.168 * Math.sin(t * 6 + i * 0.73) + (shot === 25 ? -0.53 : 0.05),
        (i - 2.5) * 0.195 + 0.15 * Math.sin(t * 4 + i),
        0.087 * Math.sin(t * 7 + i),
      )
    })
    const hit = t - contact
    if (target) {
      const { root, head, fins } = target
      root.visible = shot === 17 || (shot >= 20 && shot <= 23)
      root.position.set(...d.enemy)
      root.rotation.set(0.083 - ease(ramp(hit, 0, 0.49)) * 0.311, Math.PI + 0.21, 0)
      if (shot === 20 || shot === 21 || shot === 22) {
        const recoil = ease(ramp(hit, 0.018, 0.77))
        root.position.z += recoil * 1.59
        root.position.y += 0.586 * Math.sin(Math.PI * recoil)
        root.rotation.z = -0.285 * recoil
      }
      head.rotation.x = -0.25 + 0.09 * Math.sin(t * 6) + 0.38 * ramp(hit, 0, 0.32)
      fins.forEach((wing, i) => (wing.rotation.y = (i ? 1 : -1) * (0.31 + 0.31 * Math.cos(t * 5))))
      if (shot === 23) {
        root.rotation.y += 3.154 * u
        root.rotation.z = -0.17 + Math.sin(u * 6.91) * 0.419
        root.position.y += u * 0.948
      }
    }
    if (d.focus) {
      const head = d.focus === 'face',
        hand = d.focus === 'fist'
      const node = head ? actor.head : hand ? actor.arms[0].hand : actor.chest
      const pt = node.localToWorld(head ? V(0, 0, 0.39) : hand ? V() : V(-0.706, 1.34, -0.89))
      const eye = V(...cam.slice(0, 3))
      if (head) eye.applyQuaternion(actor.head.getWorldQuaternion(actor.head.quaternion.clone()))
      cam.splice(0, 6, ...eye.add(pt).toArray(), ...pt.toArray())
    }
    const jolt =
      (hit > 0 && hit < 1.3 ? 0.237 * Math.exp(-hit * 2.2) : 0) +
      (shot === 22 ? 0.094 * u : 0) +
      (shot === 18 ? 0.029 * u : 0)
    camera.position.set(cam[0], cam[1] + jolt * Math.cos(139 * t), cam[2] + jolt * Math.sin(101 * t))
    camera.lookAt(...cam.slice(3, 6))
    camera.rotateZ(cam[7])
    camera.fov = cam[6]
    camera.setViewOffset(1280, 720, -d.offset[0], -d.offset[1], 1280, 720)
    camera.updateMatrixWorld()
    light.heat.value = d.heat
    light.charge.value = d.chargeLight
    light.exposure.value = d.exposure
    renderer.render(scene, camera)
    d.eyes = [-0.198, 0.198].map((x) => screen(actor.head, x, 0, 0.538))
    d.grip = screen(sword, 0, 0.261, 0)
    d.emitter = screen(sword, 0, 7.24, 0)
    d.tip = screen(sword, 0, 8.1, 0)
    d.edge = screen(sword, -5.88, 3.624, 0)
    d.core = screen(scene, 0, 2.291, target?.root.position.z ?? 7.478)
    d.jet = [-1, 1].map((s) => screen(actor.chest, 0.706 * s, 1.34, -0.969))
    d.center = screen(actor.chest, 0, 1.815, 0)
    c.save()
    try {
      c.setTransform(c.canvas.width / 1280, 0, 0, c.canvas.height / 720, 0, 0)
      background(c, d, skies)
      c.drawImage(canvas, 0, 0, 1280, 720)
      foreground(c, d, skies)
    } finally {
      c.restore()
    }
  }
  return draw
}
