import {
  V,
  pi,
  sides,
  ink,
  voids,
  alloy,
  white,
  silver,
  red,
  wine,
  brass,
  gold,
  dusk,
  eye,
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

export function steed(scene) {
  const root = joint(scene),
    legs = [],
    wisps = []
  oval(root, ink, 0, 0, 0, 1.038, 0.911, 2.169)
  oval(root, dusk, 0, 0.053, 1.332, 1.01, 1.054, 1.005)
  oval(root, ink, 0, 0.069, -1.41, 1.123, 1.106, 1.177)
  tube(root, wine, 0, 0.804, -0.244, 0.974, 0.852, 0.31, 12, 1.328)
  tube(root, gold, 0, 0.94, -0.244, 0.888, 0.87, 0.073, 12, 1.328)
  const neck = joint(root, 0, 0.403, 1.325)
  rod(neck, ink, [0, 0, 0], [0, 1.964, 0.849], 0.905, 0.464, 12)
  for (let j = 0; j < 7; j++) {
    const y = 0.31 + j * 0.24,
      z = y * 0.424,
      r = 0.885 - j * 0.058
    rod(neck, j === 0 ? gold : j === 1 ? red : dusk, [0, y, z], [0, y + 0.19, z + 0.088], r, r - 0.059, 12)
  }
  const skull = joint(neck, 0, 1.919, 0.962)
  oval(skull, ink, 0, 0, 0, 0.562, 0.649, 0.68)
  rod(skull, dusk, [0, 0.069, 0.142], [0, -0.862, 0.878], 0.484, 0.344, 8)
  rod(skull, ink, [0, -0.717, 0.723], [0, -0.978, 0.947], 0.414, 0.347, 8)
  rod(skull, brass, [0, -0.749, 0.757], [0, -0.814, 0.815], 0.439, 0.446, 8)
  plate(
    skull,
    gold,
    0,
    0,
    0.623,
    [
      [-0.482, 0.599],
      [0, 0.404],
      [0.482, 0.599],
      [0.173, 0.016],
      [0, -0.682],
      [-0.173, 0.016],
    ],
    0.179,
  ).rotation.x = -0.45
  oval(skull, eye, 0, 0.26, 0.754, 0.096, 0.144, 0.074)
  for (const s of sides) {
    const m = joint(skull)
    m.scale.x = s
    rod(m, ink, [0.301, 0.257, -0.062], [0.489, 1.048, -0.33], 0.207, 0.003, 6)
    rod(m, red, [0.335, 0.388, 0.025], [0.489, 0.966, -0.246], 0.134, 0.005, 6)
    plate(
      m,
      wine,
      0.333,
      0.278,
      0.296,
      [
        [0, -0.21],
        [0.359, -0.03],
        [0.626, 0.796],
        [0.195, 0.37],
      ],
      0.222,
    ).rotation.y = 1.009
    const cheek = joint(m, 0.408, 0, 0.384)
    cheek.rotation.y = 0.968
    plate(
      cheek,
      voids,
      0,
      0,
      0,
      [
        [-0.241, 0.122],
        [0.39, 0.297],
        [0.282, -0.193],
        [-0.191, -0.221],
      ],
      0.177,
    )
    plate(
      cheek,
      eye,
      0,
      0,
      0.104,
      [
        [-0.173, -0.135],
        [0.295, 0.153],
        [0.173, -0.083],
      ],
      0.054,
    )
    plate(
      cheek,
      alloy,
      0,
      0,
      0.091,
      [
        [-0.057, -0.304],
        [0.336, -0.138],
        [0.398, 0.027],
        [0.431, -0.334],
        [0.216, -0.642],
      ],
      0.099,
    )
    pin(m, 0.488, -0.152, -0.168, 1, 0.232)
    oval(m, voids, 0.302, -0.843, 0.986, 0.072, 0.108, 0.147)
    plate(
      root,
      gold,
      0,
      0,
      2.268,
      [
        [0, -0.849],
        [0.815, 0.223],
        [0.994, 0.567],
        [0.068, 0.206],
      ],
      0.102,
    ).scale.x = s
    for (const f of sides) {
      const a = V(0.716 * s, 0.071, 1.408 * f)
      const thigh = joint(root),
        shin = joint(root),
        hoof = joint(root)
      oval(root, dusk, 0.829 * s, 0.1, 1.422 * f, 0.48, 0.882, 0.815)
      pin(root, 1.224 * s, 0.128, 1.422 * f, s, 0.68, red)
      for (let j = 0; j < 6; j++) {
        const b = (j * pi) / 3
        box(
          root,
          gold,
          1.324 * s,
          0.128 + Math.sin(b) * 0.564,
          1.422 * f + Math.cos(b) * 0.564,
          0.123,
          0.179,
          0.228,
        ).rotation.x = -b
      }
      tube(thigh, ink, 0, 0.667, 0, 0.411, 0.272, 1.222, 10)
      tube(thigh, wine, 0, 0.711, 0, 0.442, 0.326, 0.738, 10)
      tube(thigh, gold, 0, 1.116, 0, 0.338, 0.341, 0.106, 10)
      oval(shin, dusk, 0, 0, 0, 0.37, 0.363, 0.362)
      pin(shin, 0.32 * s, 0, 0, s, 0.219)
      tube(shin, silver, 0, 0.721, 0, 0.207, 0.174, 1.109, 10)
      tube(shin, ink, 0, 0.711, 0, 0.241, 0.231, 0.682, 8)
      tube(shin, red, 0, 1.129, 0, 0.249, 0.352, 0.263, 8)
      tube(hoof, ink, 0, -0.084, 0.09, 0.387, 0.281, 0.376, 8, 1.237)
      tube(hoof, alloy, 0, -0.247, 0.09, 0.403, 0.395, 0.101, 8, 1.24)
      legs.push({ s, f, a, thigh, shin, hoof })
    }
  }
  // Separate flowing vanes for crest and tail
  for (let j = 0; j < 16; j++) {
    const crest = j < 9,
      i = crest ? j : j - 9,
      a = i * 2.4
    const o = crest
      ? joint(neck, 0.261 * Math.sin(a), 2.111 - i * 0.21, 0.49 - i * 0.097)
      : joint(root, 0.37 * Math.sin(a), 0.411 + 0.24 * Math.cos(a), -2.007)
    const len = (crest ? 1.74 : 3.059) + 0.448 * Math.sin(a * 5)
    const peak = crest ? 0.844 : 0.22
    const vane = plate(
      o,
      i % 3 === 0 ? silver : white,
      0,
      0,
      0,
      [
        [0, -0.092],
        [len * 0.405, peak - 0.217],
        [len * 0.68, peak - 0.293],
        [len, peak - 0.694],
        [len * 0.88, peak - 0.044],
        [len * 0.52, peak + 0.165],
        [len * 0.29, peak + 0.157],
        [0, 0.403],
      ],
      0.135,
      0.024,
    )
    vane.rotation.y = pi / 2
    wisps.push(o)
  }
  return { root, neck, skull, legs, wisps }
}
export function gallop(h, t, rear, fly) {
  const cycle = t * 11.25,
    bob = Math.cos(cycle)
  h.neck.rotation.x = 0.135 * bob - 0.34 * rear + 0.21 * fly
  h.skull.rotation.x = 0.147 * Math.sin(cycle) + 0.36 * rear
  h.wisps.forEach((w, i) =>
    w.rotation.set(0.146 * Math.sin(t * 10 + i * 1.36), 0.159 * Math.cos(t * 9 + i * 2.22), 0),
  )
  for (const { a, s, f, thigh, shin, hoof } of h.legs) {
    const phase = cycle + s * 0.505 + (f > 0 ? 0 : 3.48)
    const stride = Math.sin(phase),
      lift = Math.max(0, Math.cos(phase))
    const b = V(s * 0.781, -2.429 + lift * 0.862 - 0.109 * bob, f * 1.431 + 1.376 * stride)
    b.lerp(V(0.846 * s, f > 0 ? -0.832 + 0.202 * s : -2.449, f > 0 ? 2.272 + s * 0.268 : -1.56), rear)
    b.lerp(V(0.82 * s, f > 0 ? -1.09 + 0.42 * s : -1.83 + s * 0.202, f > 0 ? 2.527 + s * 0.507 : -3.021), fly)
    const k = bend(a, b, V(0, -0.1, f), 1.371, 1.366)
    link(thigh, a, k, 1.371)
    link(shin, k, b, 1.366)
    hoof.position.copy(b)
    hoof.rotation.x = lift * 0.747 + 0.733 * fly
  }
}
