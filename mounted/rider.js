import {
  BufferGeometry,
  Float32BufferAttribute,
  CanvasTexture,
  SRGBColorSpace,
  Mesh,
  MeshBasicMaterial,
} from '../vendor/three/three.module.min.js'
import { equipment, elements } from '../catalog.js'
import {
  V,
  pi,
  sides,
  ink,
  voids,
  alloy,
  silver,
  navy,
  blue,
  wine,
  brass,
  gold,
  dusk,
  plasma,
  joint,
  oval,
  tube,
  plate,
  box,
  rod,
  pin,
  link,
  bend,
} from './armor.js'

function fist(h) {
  box(h, ink, 0, 0, 0, 0.641, 0.592, 0.549)
  for (let j = 0; j < 4; j++) {
    const y = 0.213 - j * 0.143
    box(h, dusk, -0.039, y, 0.241, 0.481, 0.12, 0.213)
    box(h, navy, -0.228, y, 0.128, 0.22, 0.119, 0.287)
    box(h, alloy, 0.155, y, 0.317, 0.166, 0.106, 0.083)
  }
  box(h, ink, 0.198, 0.173, 0.331, 0.334, 0.212, 0.166).rotation.z = 0.51
}
export function makeRider(scene, gear) {
  const root = joint(scene),
    chest = joint(root)
  oval(root, ink, 0, 0.084, 0, 0.852, 0.574, 0.676)
  tube(root, alloy, 0, 0.455, 0, 0.918, 0.872, 0.247, 12, 0.839)
  tube(root, silver, 0, 0.495, 0, 0.925, 0.914, 0.1, 12, 0.842)
  box(root, dusk, 0, 0.404, 0.744, 0.561, 0.293, 0.125)
  const cape = cuirass(chest)
  const head = portrait(chest, gear),
    arms = [],
    legs = []
  for (const s of sides) {
    const shoulder = joint(chest, 1.361 * s, 2.03, 0)
    oval(shoulder, alloy, 0, 0, 0, 0.547, 0.566, 0.568)
    oval(shoulder, navy, 0, 0.103, 0, 0.544, 0.487, 0.554)
    pauldron(shoulder, s)
    const bicep = joint(chest),
      fore = joint(chest),
      hand = joint(chest)
    tube(bicep, ink, 0, 0.644, 0, 0.354, 0.32, 1.07, 12)
    for (let j = 0; j < 3; j++)
      tube(bicep, alloy, 0, 0.44 + j * 0.225, 0, 0.368 - j * 0.006, 0.367 - j * 0.006, 0.041)
    oval(fore, ink, 0, 0, 0, 0.357, 0.364, 0.354)
    tube(fore, navy, 0, 0.784, 0, 0.469, 0.376, 1.212, 16)
    tube(fore, gold, 0, 0.219, 0, 0.41, 0.481, 0.146)
    for (let j = 0; j < 3; j++)
      tube(fore, brass, 0, 0.292 + j * 0.378, 0, 0.485 - 0.027 * j, 0.49 - 0.027 * j, 0.037)
    tube(fore, dusk, 0, 1.362, 0, 0.399, 0.346, 0.145)
    fist(hand)
    arms.push({ s, shoulder, bicep, fore, hand })
    const thigh = joint(root),
      shin = joint(root),
      foot = joint(root)
    tube(thigh, dusk, 0, 0.816, 0, 0.502, 0.382, 1.38, 14)
    tube(thigh, gold, 0, 1.239, 0, 0.432, 0.416, 0.073)
    oval(shin, ink, 0, 0, 0, 0.432, 0.438, 0.45)
    tube(shin, navy, 0, 1, 0, 0.469, 0.637, 1.816)
    tube(shin, gold, 0, 0.157, 0, 0.394, 0.495, 0.317)
    for (let j = 0; j < 3; j++)
      tube(shin, dusk, 0, 0.524 + j * 0.512, 0, 0.538 + 0.047 * j, 0.54 + 0.047 * j, 0.034)
    oval(foot, navy, 0, -0.038, 0.249, 0.539, 0.411, 0.911)
    box(foot, ink, 0, -0.251, 0.277, 0.984, 0.217, 1.511)
    tube(foot, navy, 0, -0.182, 0.779, 0.551, 0.418, 0.33, 8, 1.019)
    legs.push({ s, thigh, shin, foot })
  }
  return { root, chest, head, arms, legs, cape }
}
// All coordinates are in the hip or shoulder frame. The two wrists use the same grip axis.
export function poseRider(actor, weapon, pose) {
  const { arms, legs, head, chest } = actor
  chest.rotation.set(...pose.lean, 'YXZ')
  head.rotation.set(...pose.look, 'YXZ')
  const axis = V(...pose.axis).normalize(),
    grip = V(...pose.grip)
  weapon.position.copy(grip)
  weapon.quaternion.setFromUnitVectors(V(0, 1, 0), axis)
  weapon.rotateY(pose.roll)
  for (const { s, bicep, fore, hand, shoulder } of arms) {
    const wrist = grip.clone()
    if (s > 0) wrist.addScaledVector(axis, -0.781).lerp(V(...pose.free), 1 - pose.two)
    const a = shoulder.position,
      elbow = bend(a, wrist, V(s, -0.735, -0.407), 1.275, 1.575)
    link(bicep, a, elbow, 1.275)
    link(fore, elbow, wrist, 1.575)
    hand.position.copy(wrist)
    hand.quaternion.copy(weapon.quaternion)
    if (s > 0) hand.quaternion.slerp(fore.quaternion, 1 - pose.two)
  }
  for (const { s, thigh, shin, foot } of legs) {
    const a = V(0.653 * s, 0, 0),
      b = V(...(s > 0 ? pose.left : pose.right))
    const knee = bend(a, b, V(s * 0.532, 0, 1), 1.63, 1.99)
    link(thigh, a, knee, 1.63)
    link(shin, knee, b, 1.99)
    foot.position.copy(b)
    foot.rotation.set(pose.toe, 0.23 * s, 0)
  }
}

// The face is painted in cylindrical coordinates on a tapered jaw. Keep the
// eyes on the same surface as the cheeks during the extreme close-up.
function face(head) {
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 768
  const c = canvas.getContext('2d')
  c.translate(768, 384)
  c.scale(425, -512)
  const skin = c.createLinearGradient(0, -0.6, 0, 0.6)
  skin.addColorStop(0, '#de8f67')
  skin.addColorStop(0.26, '#ffd5aa')
  skin.addColorStop(0.57, '#ffcc9b')
  skin.addColorStop(0.68, '#d77a56')
  skin.addColorStop(1, '#b65b4f')
  c.fillStyle = skin
  c.fillRect(-2, -1, 4, 2)
  function shape(color, ...points) {
    c.beginPath()
    for (const [x, y] of points) c.lineTo(x, y)
    c.closePath()
    c.fillStyle = color
    c.fill()
  }
  function circle(x, y, rx, ry, color) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
    c.fill()
  }
  for (const side of sides) {
    c.save()
    c.scale(side, 1)
    shape('#d58a64', [0.07, -0.025], [0.4, 0.17], [0.46, 0.078], [0.35, -0.098], [0.12, -0.092])
    shape('#fff5dc', [0.075, -0.016], [0.205, 0.06], [0.367, 0.091], [0.312, -0.072], [0.17, -0.099])
    c.save()
    c.clip()
    circle(0.2, -0.006, 0.094, 0.132, '#211327')
    circle(0.2, -0.014, 0.075, 0.11, '#9c4220')
    circle(0.2, -0.047, 0.067, 0.064, '#ffb322')
    circle(0.2, 0.005, 0.04, 0.08, '#241325')
    circle(0.17, 0.015, 0.019, 0.018, 'white')
    circle(0.233, -0.071, 0.016, 0.01, '#fff49b')
    c.restore()
    shape(
      '#34192a',
      [0.056, -0.033],
      [0.165, 0.078],
      [0.359, 0.124],
      [0.421, 0.133],
      [0.343, 0.056],
      [0.175, 0.03],
    )
    shape(
      '#492129',
      [0.06, 0.062],
      [0.095, 0.062],
      [0.317, 0.222],
      [0.431, 0.236],
      [0.337, 0.263],
      [0.162, 0.178],
    )
    shape('#863d33', [0.245, -0.101], [0.326, -0.073], [0.37, 0.028], [0.31, -0.065])
    shape('#f4a478', [0.28, -0.151], [0.46, -0.067], [0.421, -0.153], [0.315, -0.184])
    c.restore()
  }
  shape('#bc5d47', [0, 0.01], [-0.046, -0.172], [0.015, -0.202], [-0.009, -0.169])
  shape('#fff1c8', [0.005, -0.095], [0.03, -0.157], [-0.018, -0.16])
  shape(
    '#581e27',
    [-0.148, -0.321],
    [-0.069, -0.295],
    [0.053, -0.291],
    [0.134, -0.273],
    [0.07, -0.307],
    [-0.063, -0.315],
  )
  shape('#ffedbf', [-0.05, -0.356], [0.055, -0.343], [0.002, -0.365])

  const profile = [
    [-0.615, 0.05, 0.2],
    [-0.565, 0.186, 0.335],
    [-0.424, 0.37, 0.437],
    [-0.19, 0.5, 0.512],
    [0.04, 0.554, 0.538],
    [0.31, 0.571, 0.534],
    [0.59, 0.415, 0.394],
    [0.72, 0.08, 0.08],
  ]
  const positions = [],
    uv = [],
    indices = []
  for (const [i, [y, width, depth]] of profile.entries()) {
    for (let j = 0; j <= 48; j++) {
      const a = (j / 24 - 1) * pi
      positions.push(width * Math.sin(a), y, depth * Math.cos(a) + (y < -0.55 ? 0.115 : 0.015))
      uv.push(0.5 + a / (2 * pi), 0.5 + y / 1.5)
      if (i && j) {
        const k = i * 49 + j
        indices.push(k - 50, k - 49, k, k - 50, k, k - 1)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setIndex(indices)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  head.add(new Mesh(geometry, new MeshBasicMaterial({ map })))
}

function portrait(chest, gear) {
  const head = joint(chest, 0, 3.035, 0.06)
  face(head)
  const hat = equipment[gear[1]]
  const band = hat ? parseInt(hat.color.slice(1), 16) : 0xb76839
  const jewel = hat ? parseInt(elements[hat.element][0].slice(1), 16) : plasma
  const hair = 0x632e28
  oval(head, hair, 0, 0.175, -0.208, 0.644, 0.716, 0.564)
  for (const s of sides) {
    const side = joint(head)
    side.scale.x = s
    oval(side, 0xe89567, 0.51, -0.165, -0.022, 0.113, 0.21, 0.135)
    oval(side, gold, 0.578, -0.33, 0.048, 0.05, 0.075, 0.048)
    rod(side, gold, [0.578, -0.36, 0.05], [0.6, -0.565, 0.04], 0.028, 0.004)
    for (let i = 0; i < 5; i++) {
      const y = 0.45 - i * 0.164
      rod(
        side,
        i % 2 ? 0x894334 : hair,
        [0.458, y, 0.024],
        [0.688, y - 0.235, -0.81 + i * 0.049],
        0.238,
        0.006,
        6,
      )
    }
    rod(side, hair, [0.454, 0.305, 0.228], [0.539, -0.38, 0.189], 0.159, 0.004, 7)
    rod(side, 0xa85232, [0.461, 0.304, 0.302], [0.519, -0.182, 0.29], 0.09, 0.002, 6)
  }
  oval(head, hair, 0, 0.43, 0, 0.62, 0.51, 0.54)
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.143
    const z = 0.51 - 0.82 * x * x
    const tip = i === 0 ? -0.058 : 0.09 + Math.abs(i) * 0.032
    rod(head, i % 2 ? hair : 0x854029, [x, 0.563, z - 0.02], [x + 0.15, tip, z + 0.067], 0.17, 0.002, 5)
    rod(head, 0xb45833, [x, 0.49, z + 0.089], [x + 0.092, tip + 0.14, z + 0.104], 0.048, 0.001, 5)
  }
  tube(head, band, 0, 0.502, -0.02, 0.68, 0.696, 0.204, 24, 1.085)
  for (const y of [0.407, 0.59]) tube(head, gold, 0, y, -0.02, 0.7, 0.7, 0.033, 24, 1.09)
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.174
    rod(
      head,
      i % 2 ? 0x8c422b : hair,
      [x, 0.65, 0.315 - x * x],
      [x * 1.49 + 0.18, 0.91 + 0.235 * Math.cos(i * 1.83), -0.65 + 0.22 * Math.sin(i)],
      0.244,
      0.003,
      6,
    )
  }
  if (hat?.base === 2) {
    for (const s of [-1, 0, 1]) {
      rod(head, band, [0.45 * s, 0.56, 0.59 - 0.12 * Math.abs(s)], [0.59 * s, 1.092, 0.526], 0.137, 0.006, 5)
    }
  }
  for (const [r, z, col] of [
    [0.158, 0.724, gold],
    [0.11, 0.76, ink],
    [0.083, 0.792, jewel],
  ]) {
    box(head, col, 0, 0.51, z, r, r, 0.058).rotation.z = pi / 4
  }
  return head
}

function pauldron(node, s) {
  const p = joint(node)
  p.scale.x = s
  for (let i = 0; i < 3; i++) {
    const armor = joint(p, -0.13 + i * 0.138, 0.38 - i * 0.218, -0.012)
    armor.rotation.z = -0.11 - i * 0.056
    tube(armor, i === 0 ? blue : navy, 0, 0, 0, 0.69, 0.482, 0.36, 8, 1.12)
    tube(armor, gold, 0, -0.157, 0, 0.709, 0.673, 0.062, 8, 1.12)
  }
  pin(p, 0.804, 0.026, 0, 1, 0.273, plasma)
  for (let i = 0; i < 3; i++) {
    const x = 0.03 + i * 0.188,
      y = 0.44 - i * 0.16
    rod(p, i === 0 ? gold : blue, [x, y, 0.012], [x + 0.61, y + 0.72 - i * 0.126, -0.855], 0.211, 0.004, 6)
  }
}

function cuirass(chest) {
  tube(chest, ink, 0, 1.331, 0, 0.723, 1.136, 1.929, 12, 0.757)
  for (let i = 0; i < 4; i++) {
    const y = 0.668 + i * 0.312,
      r = 0.731 + i * 0.081
    tube(chest, i % 2 ? navy : dusk, 0, y, 0, r, r + 0.148, 0.307, 10, 0.807)
    tube(chest, i % 2 ? blue : alloy, 0, y - 0.13, 0, r + 0.038, r + 0.049, 0.046, 10, 0.817)
  }
  for (const s of sides) {
    const p = joint(chest)
    p.scale.x = s
    oval(p, navy, 0.497, 1.912, 0, 0.697, 0.535, 0.766)
    for (let i = 0; i < 3; i++) {
      const panel = joint(p, 0, 1.62 - i * 0.197, 0.822 - i * 0.064)
      panel.rotation.y = 0.27
      plate(
        panel,
        gold,
        0,
        0,
        0,
        [
          [0, -0.318],
          [0.816, 0.057],
          [1.26, 0.579],
          [0.493, 0.296],
          [0, 0.102],
        ],
        0.071,
      )
      plate(
        panel,
        i ? navy : blue,
        0,
        0.046,
        0.051,
        [
          [0, -0.31],
          [0.804, 0.071],
          [1.223, 0.55],
          [0.474, 0.307],
          [0, 0.101],
        ],
        0.064,
      )
    }
    for (let i = 0; i < 3; i++) {
      const angle = 0.2 + i * 0.2
      const wing = joint(p, 0.67, 1.486, -0.639)
      wing.rotation.y = angle
      rod(wing, gold, [0, 0, 0], [1 + i * 0.38, 1.17 - i * 0.412, -1.85], 0.162, 0.008, 6)
      rod(wing, blue, [0, -0.09, 0], [0.94 + i * 0.37, 1.04 - i * 0.403, -1.84], 0.185, 0.006, 6)
    }
    oval(p, gold, 0.706, 1.34, -0.748, 0.399, 0.405, 0.214)
    oval(p, plasma, 0.706, 1.34, -0.89, 0.289, 0.277, 0.136)
  }
  // Crescent clasp on the same purple scales as the field sprite.
  oval(chest, gold, 0, 1.686, 0.971, 0.351, 0.414, 0.122)
  oval(chest, ink, 0, 1.689, 1.016, 0.3, 0.351, 0.12)
  oval(chest, plasma, 0, 1.689, 1.069, 0.209, 0.282, 0.126)
  oval(chest, navy, 0.058, 1.759, 1.112, 0.163, 0.218, 0.099)
  tube(chest, wine, 0, 2.377, 0, 0.795, 0.69, 0.32, 16, 0.909)
  tube(chest, 0xc33658, 0, 2.438, 0, 0.819, 0.706, 0.192, 16, 0.97).rotation.z = 0.113
  const cape = []
  for (let i = 0; i < 6; i++) {
    const strip = joint(chest, (i - 2.5) * 0.26, 2.394, -0.429)
    const len = i === 0 || i === 5 ? 4.38 : 3.79
    plate(
      strip,
      i % 2 ? 0xa92248 : 0xcb354e,
      0,
      0,
      0,
      [
        [0, 0.114],
        [1.18, 0.365],
        [2.25, 0.243],
        [len, -0.085],
        [len - 0.632, -0.35],
        [len - 0.445, -0.528],
        [2.203, -0.148],
        [1.267, -0.036],
        [0, -0.323],
      ],
      0.081,
    ).rotation.y = pi / 2
    cape.push(strip)
  }
  return cape
}

export function moonScythe(chest) {
  const shaft = joint(chest)
  tube(shaft, ink, 0, 2.884, 0, 0.123, 0.121, 9.64, 12)
  for (const y of [-1.776, -1.52, 0.475, 0.83, 2.02, 3.31, 4.66, 5.89, 6.23, 6.58, 7.13]) {
    tube(shaft, gold, 0, y, 0, 0.162, 0.164, 0.104, 12)
  }
  for (const s of sides) {
    rod(shaft, plasma, [0.104 * s, 0.983, 0], [0.104 * s, 6.48, 0], 0.032)
    rod(shaft, gold, [0, 6.066, 0], [0.577 * s, 7.876, 0], 0.18, 0.012, 6)
  }
  rod(shaft, gold, [0, -1.807, 0], [0, -2.624, 0], 0.205, 0.004)
  // A swept, double-bevelled crescent. The inner edge follows the cut.
  const arc = [
    [1.567, 6.036],
    [1.188, 7.667],
    [0.078, 8.184],
    [-1.652, 7.926],
    [-3.377, 7.08],
    [-4.804, 5.81],
    [-5.88, 3.624],
    [-4.568, 4.885],
    [-3.014, 5.826],
    [-1.38, 6.318],
    [0.061, 6.697],
  ]
  plate(shaft, silver, 0, 0, 0, arc, 0.154, 0.026)
  for (const s of sides) {
    const layer = joint(shaft)
    layer.scale.z = s
    plate(
      layer,
      navy,
      0,
      0,
      0.097,
      arc.slice(0, 7).concat([
        [-4.591, 5.331],
        [-2.851, 6.428],
        [-1.194, 6.834],
        [0.117, 6.972],
      ]),
      0.078,
    )
    plate(
      layer,
      plasma,
      0,
      0,
      0.143,
      [
        [-5.824, 3.728],
        [-4.631, 5.493],
        [-3.27, 6.461],
        [-1.34, 7.072],
        [0, 7.128],
        [-1.29, 6.876],
        [-3.303, 6.315],
        [-4.57, 5.342],
      ],
      0.034,
    )
    plate(
      layer,
      gold,
      0,
      0,
      0.16,
      [
        [1.575, 6.028],
        [1.063, 7.339],
        [0.02, 7.631],
        [-1.8, 7.442],
        [-3.75, 6.736],
        [-1.623, 7.652],
        [0.085, 7.989],
        [1.22, 7.643],
      ],
      0.084,
    )
    for (let i = 0; i < 3; i++)
      rod(
        layer,
        gold,
        [-0.82 - i * 0.679, 7.275 - i * 0.142, 0.1],
        [-1.862 - i * 0.856, 8.69 - i * 0.509, 0],
        0.151,
        0.008,
      )
    oval(layer, gold, 0, 7.243, 0.227, 0.597, 0.601, 0.132)
    oval(layer, ink, 0, 7.243, 0.306, 0.46, 0.469, 0.111)
    oval(layer, plasma, 0, 7.243, 0.379, 0.286, 0.309, 0.105)
  }
  return shaft
}
