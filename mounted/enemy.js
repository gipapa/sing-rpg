import { elements, realms } from '../catalog.js'
import { joint, rod, oval, plate, tube, ink, gold, sides, eye, brass, voids, silver } from './armor.js'

const color = (hex) => parseInt(hex.slice(1), 16)

function antlers(p) {
  rod(p, gold, [0.28, 0.35, 0], [0.93, 1.45, -0.232], 0.115, 0.015)
  for (let j = 0; j < 3; j++) {
    const x = 0.44 + j * 0.153,
      y = 0.61 + j * 0.254
    rod(p, silver, [x, y, -0.06 - j * 0.07], [x + 0.414, y + 0.115, -0.14], 0.09, 0.062)
    rod(p, gold, [x + 0.414, y + 0.115, -0.14], [x + 0.503, y + 0.633, -0.17], 0.067, 0.005)
  }
}

function wings(p, hide, trim) {
  plate(
    p,
    hide,
    0.39,
    0,
    0,
    [
      [0, 0],
      [0.836, 0.91],
      [2.867, 1.732],
      [2.547, 0.682],
      [2.312, 0.945],
      [1.847, -0.191],
      [1.535, 0.266],
      [1.227, -0.803],
      [0.906, -0.678],
      [0.511, -1.046],
    ],
    0.123,
  )
  for (let i = 0; i < 3; i++) {
    const x = 1.211 + i * 0.728
    rod(p, trim, [x, 0.89 + i * 0.32, 0], [x + 0.262, 1.55 + i * 0.32, 0.02], 0.104, 0.007, 6)
    rod(p, gold, [x, 0.818 + i * 0.302, 0.105], [x - 0.173, 0.143 + i * 0.29, 0.152], 0.048, 0.006, 6)
  }
  rod(p, trim, [0.39, 0, 0], [1.226, 0.91, 0], 0.175, 0.12)
  rod(p, trim, [1.226, 0.91, 0], [3.422, 1.977, 0], 0.128, 0.003)
  for (const [x, y] of [
    [2.235, -0.21],
    [1.612, -0.855],
    [0.885, -1.1],
  ]) {
    rod(p, ink, [1.545, 0.949, 0.073], [x, y, 0.086], 0.076, 0.016)
  }
}

function quadruped(root, head, kind, hide, trim) {
  const dragon = kind === 'dragon',
    beast = kind === 'lion' || kind === 'griffin'
  const reptile = dragon || kind === 'lizard'
  oval(root, hide, 0, 1.59, 0, 0.823, 0.783, 1.564)
  rod(root, hide, [0, 1.451, 0.68], [0, 2.847, 1.069], 0.669, 0.461)
  rod(root, trim, [0, 1.551, 1.149], [0, 2.861, 1.373], 0.39, 0.273)
  head.position.set(0, 2.783, 1.21)
  oval(head, hide, 0, 0, 0, 0.701, 0.693, 0.757)
  oval(head, ink, 0, -0.348, 0.752, 0.488, 0.22, 0.627)
  oval(head, trim, 0, -0.194, 0.846, 0.519, 0.199, 0.666)
  if (reptile) {
    for (const s of sides) {
      rod(head, ink, [s * 0.19, -0.143, 1.407], [s * 0.266, -0.113, 1.312], 0.057)
      rod(head, trim, [s * 0.251, 0.036, 1.27], [s * 0.72, 0.493, 0.36], 0.112, 0.204, 6)
      for (let i = 0; i < 4; i++)
        rod(
          head,
          silver,
          [s * 0.419, -0.294, 0.712 + 0.135 * i],
          [s * 0.402, -0.516, 0.778 + 0.135 * i],
          0.066,
          0.004,
          5,
        )
    }
    plate(
      head,
      hide,
      0,
      0.279,
      0.571,
      [
        [0, -0.43],
        [0.39, 0.162],
        [0, 0.639],
        [-0.39, 0.162],
      ],
      0.189,
    )
    head.scale.set(1.13, 1.14, 1.21)
  } else oval(head, voids, 0, -0.176, 1.427, 0.259, 0.134, 0.14)
  const tail = joint(root, 0, 1.704, -1.118)
  rod(tail, hide, [0, 0, 0], [0, -0.358, -1.257], 0.461, 0.236)
  rod(tail, trim, [0, -0.358, -1.257], [0, 0.574, -2.561], 0.241, 0.003)
  if (reptile) {
    for (let i = 0; i < 7; i++) {
      const z = 1.055 - i * 0.465,
        y = 2.377 - i * 0.14
      rod(root, trim, [0, y - 0.366, z], [0, y + 0.466, z - 0.571], 0.23, 0.004, 6)
    }
  }
  for (const s of sides) {
    const p = joint(head)
    p.scale.x = s
    if (kind === 'hart') antlers(p)
    if (beast) {
      for (let i = 0; i <= 6; i++) {
        const angle = i * 0.47
        const x = Math.sin(angle),
          y = Math.cos(angle)
        rod(
          p,
          i % 2 ? brass : gold,
          [x * 0.384, y * 0.384, -0.185],
          [x * 1.279, y * 1.231, -0.574],
          0.357,
          0.005,
          6,
        )
      }
    }
    rod(p, hide, [0.376, 0.33, 0], [0.729, 0.992, -0.37], 0.257, 0.005, 6)
    if (reptile) {
      rod(p, gold, [0.387, 0.326, -0.243], [0.956, 1.209, -1.178], 0.197, 0.003, 7)
      for (let j = 0; j < 3; j++)
        rod(p, trim, [0.479, 0.208 - j * 0.217, 0], [1.193, 0.754 - j * 0.42, -0.692], 0.178, 0.005, 6)
    }
    rod(p, ink, [0.103, 0.004, 0.666], [0.632, 0.266, 0.453], 0.117, 0.138)
    rod(p, eye, [0.146, -0.006, 0.749], [0.559, 0.151, 0.609], 0.052, 0.097)
    rod(p, silver, [0.359, -0.246, 1.171], [0.334, -0.608, 1.19], 0.085, 0.005)
    for (const f of sides) {
      const x = s * 0.687,
        z = 0.94 * f
      oval(root, hide, x, 1.35, z, 0.424, 0.635, 0.438)
      rod(root, hide, [x, 1.361, z], [x, 0.278, z + 0.211], 0.321, 0.213)
      oval(root, ink, x, 0.22, z + 0.362, 0.368, 0.222, 0.515)
      for (let j = -1; j <= 1; j++)
        rod(root, trim, [x + j * 0.176, 0.213, z + 0.59], [x + j * 0.206, 0.076, z + 1.046], 0.112, 0.005)
    }
  }
}

function knight(root, head, kind, hide, trim) {
  const royal = kind === 'queen',
    stone = kind === 'golem'
  head.position.y = 3.476
  tube(root, hide, 0, 2.013, 0, 0.739, 1.127, 1.882, 8, 0.728)
  tube(root, ink, 0, 1.375, 0, 0.91, 0.828, 0.263, 8, 0.823)
  if (royal) tube(root, trim, 0, 0.914, 0, 1.546, 0.569, 1.799, 12)
  oval(head, ink, 0, 0, 0, 0.647, 0.685, 0.594)
  tube(head, hide, 0, 0.212, 0, 0.681, 0.572, 0.59, 10)
  for (const s of sides) {
    const p = joint(head)
    p.scale.x = s
    rod(p, eye, [0.053, -0.137, 0.57], [0.49, -0.009, 0.424], 0.05, 0.073)
    if (kind === 'stag') antlers(p)
    if (kind === 'general' || royal) {
      rod(p, gold, [0.287, 0.328, 0], [0.827, 1.183, -0.125], 0.17, 0.015)
      rod(p, trim, [0.023, 0.432, 0.333], [0.28, 1.413, 0.116], 0.167, 0.012)
    }
    plate(
      p,
      trim,
      0,
      -0.098,
      0.547,
      [
        [0, -0.56],
        [0.387, -0.352],
        [0.442, -0.087],
        [0, -0.217],
      ],
      0.095,
    )
    oval(root, trim, s * 1.022, 2.653, 0, 0.621, 0.451, 0.623, 8)
    rod(root, ink, [s * 0.906, 2.708, 0], [s * 1.346, 1.59, 0.39], 0.34, 0.28)
    oval(root, hide, s * 1.346, 1.546, 0.394, stone ? 0.756 : 0.422, 0.546, 0.51, 8)
    rod(root, hide, [s * 0.442, 1.328, 0], [s * 0.692, 0.155, 0], 0.297, 0.384, 8)
    oval(root, ink, s * 0.69, 0.19, 0.159, 0.455, 0.29, 0.526)
  }
  oval(root, gold, 0, 2.423, 0.715, 0.34, 0.378, 0.143)
  oval(root, trim, 0, 2.423, 0.848, 0.258, 0.298, 0.108)
}

export function makeFoe(scene, foe) {
  if (!foe) return null
  const root = joint(scene),
    head = joint(root),
    fins = []
  const { kind, form, country, element } = foe
  const hide = color(realms[country].color),
    trim = color(elements[element][0])
  if (kind === 'crab') {
    head.position.y = 1.751
    oval(head, hide, 0, 0, 0, 1.456, 0.918, 1.023, 10)
    for (const s of sides) {
      oval(head, ink, s * 0.48, 0.324, 0.868, 0.216, 0.214, 0.136)
      oval(head, eye, s * 0.48, 0.325, 0.96, 0.098, 0.127, 0.064)
      for (let i = 0; i < 3; i++) {
        const z = i * 0.647 - 0.734
        rod(root, hide, [s * 0.628, 1.6, z], [s * 1.833, 1.152, z], 0.22, 0.172)
        rod(root, trim, [s * 1.833, 1.152, z], [s * 2.132, 0.02, z], 0.193, 0.013)
      }
      rod(head, hide, [s * 0.772, 0, 0.378], [s * 1.736, 0.724, 1.069], 0.225, 0.251)
      oval(head, trim, s * 1.736, 0.724, 1.069, 0.57, 0.54, 0.392)
      for (const j of sides)
        rod(
          head,
          trim,
          [s * 1.736 + j * 0.336, 0.861, 1.069],
          [s * 1.736 + j * 0.173, 1.782, 1.161],
          0.241,
          0.005,
        )
    }
  } else if (kind === 'owl') {
    oval(root, hide, 0, 1.226, 0, 0.993, 1.22, 0.844)
    head.position.y = 2.363
    oval(head, hide, 0, 0, 0, 1.208, 0.998, 0.947)
    for (const s of sides) {
      oval(head, ink, s * 0.454, 0, 0.748, 0.444, 0.423, 0.201)
      oval(head, eye, s * 0.454, 0, 0.934, 0.243, 0.239, 0.096)
      oval(head, voids, s * 0.44, 0, 1.019, 0.083, 0.176, 0.054)
      rod(head, trim, [s * 0.236, 0.236, 0.755], [s * 1.343, 1.091, 0], 0.274, 0.003)
    }
    rod(head, gold, [0, 0, 0.891], [0, -0.507, 1.275], 0.219, 0.002, 6)
  } else if (['wolf', 'lizard', 'lion', 'hart', 'griffin', 'dragon'].includes(kind)) {
    quadruped(root, head, kind, hide, trim)
  } else knight(root, head, kind, hide, trim)
  if (['griffin', 'owl', 'dragon'].includes(kind)) {
    for (const s of sides) {
      const wing = joint(root, 0, kind === 'owl' ? 1.622 : 2.198, -0.117)
      wing.scale.x = s
      wings(wing, hide, trim)
      fins.push(wing)
    }
  }
  const crest = joint(head, 0, 0.422, kind === 'crab' || kind === 'owl' ? 0.91 : 0.592)
  plate(
    crest,
    gold,
    0,
    0,
    0,
    [
      [0, -0.231],
      [0.17, 0.062],
      [0, 0.314],
      [-0.17, 0.062],
    ],
    0.094,
  )
  for (let i = 0; i <= form; i++) {
    const a = (i * Math.PI) / 4
    oval(crest, eye, 0.203 * Math.sin(a), 0.249 * Math.cos(a), 0.085, 0.037, 0.044, 0.021, 6)
  }
  root.scale.setScalar(foe.base === 5 ? 1.27 : kind === 'crab' ? 1.15 : 0.995)
  return { root, head, fins }
}
