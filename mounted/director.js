export const sat = (x) => Math.max(0, Math.min(1, x)),
  ramp = (x, a, b) => sat((x - a) / (b - a)),
  ease = (x) => x * x * (3 - 2 * x)
export function mix(a, b, u) {
  if (Array.isArray(a)) return a.map((x, i) => mix(x, b[i], u))
  if (typeof a === 'object') return Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], u)]))
  return a + (b - a) * u
}
export function track(t, keys) {
  for (let i = 1; i < keys.length; i++) {
    const [a, A] = keys[i - 1],
      [b, B] = keys[i]
    if (t <= b) return mix(A, B, ease(ramp(t, a, b)))
  }
  return mix(keys.at(-2)[1], keys.at(-1)[1], 1)
}
// Pose channels in each interchangeable actor's local frame
const seat = {
  lean: [0.126, -0.085, 0],
  look: [0.012, -0.2, -0.05],
  grip: [-2.11, 1.013, 1.209],
  axis: [-0.33, 0.71, -0.802],
  roll: 0.61,
  free: [1.135, 1.19, 1.461],
  two: 0,
  left: [1.458, -1.921, -0.461],
  right: [-1.458, -1.921, -0.461],
  toe: 0.37,
}
const charge = {
  ...seat,
  lean: [0.479, -0.143, -0.106],
  look: [-0.356, -0.043, 0.072],
  axis: [-0.265, 0.246, -1],
  grip: [-2.013, 1.127, 0.367],
}
const rear = {
  ...seat,
  lean: [0.263, -0.326, 0.127],
  look: [0.201, 0.013, 0],
  axis: [-0.21, 0.836, 0.532],
  grip: [-1.967, 2.279, 1.275],
  roll: -0.93,
  free: [1.239, 1.037, 1.097],
}
const leap = {
  ...rear,
  lean: [0.021, -0.053, 0.008],
  look: [0.281, -0.031, 0],
  grip: [-2.439, 1.183, 1.434],
  axis: [-0.597, 0.048, 0.933],
  roll: -1.34,
  free: [2.726, 1.475, -0.876],
  left: [1.341, -2.935, -1.781],
  right: [-1.183, -2.135, 0.37],
  toe: 1.064,
}
const take = {
  ...leap,
  lean: [-0.135, 0.267, -0.161],
  grip: [-0.337, 2.784, 1.983],
  axis: [-0.49, 0.861, 0.17],
  two: 1,
  roll: -0.726,
}
const high = {
  ...take,
  lean: [-0.274, 0.19, -0.161],
  look: [0.498, -0.216, 0.078],
  grip: [-0.037, 4.124, 0.216],
  axis: [-0.044, 0.587, -0.815],
  roll: 1.243,
  left: [1.186, -2.546, -2.061],
  right: [-1.296, -2.707, 0.098],
}
const plunge = {
  ...high,
  lean: [0.245, 0.012, 0.024],
  look: [0.17, 0, 0],
  axis: [0, 0.417, -0.924],
  grip: [0, 4.273, 0.121],
  left: [0.991, -2.981, -1.486],
  right: [-1.036, -2.138, 0.049],
}
const swing = {
  ...plunge,
  lean: [0.446, 0, 0],
  grip: [0, 3.337, 1.973],
  axis: [0, 0.977, 0.214],
  roll: 1.524,
}
const chop = {
  ...swing,
  lean: [0.579, 0, 0],
  grip: [0, 1.699, 2.071],
  axis: [0, 0.439, 0.899],
  left: [1.041, -1.996, -2.283],
  right: [-1.123, -2.059, 1.072],
  toe: 0.067,
}
const down = {
  ...chop,
  lean: [0.789, -0.13, 0.072],
  look: [-0.314, 0.052, 0],
  grip: [0, 1.248, 2.416],
  axis: [0, 0.506, 0.863],
  left: [1.196, -1.817, -2.699],
  right: [-1.193, -1.81, 1.428],
}
const finish = {
  ...down,
  lean: [0.012, 0.286, 0.046],
  look: [0.13, -0.496, -0.037],
  grip: [-2.059, 0.063, 0.498],
  axis: [-0.21, -0.217, 0.951],
  free: [2.211, 0.168, 0.361],
  roll: 1.083,
  two: 0,
  left: [1.289, -3.354, -0.662],
  right: [-1.413, -3.342, 0.709],
}

// Each cut has an independent lens and film offset.
// Last entry is the exclusive out point, so all cues use seconds from zero.
const runtime = 44
export const contact = 29.02
const cuts = [
  0,
  4.68,
  6.18,
  7.18,
  8.75,
  9.76,
  11.19,
  13.17,
  14.32,
  15.08,
  17.47,
  18.47,
  20.98,
  22.2,
  22.74,
  23.45,
  23.91,
  24.46,
  26.19,
  28.17,
  28.82,
  30.14,
  31.47,
  32.97,
  34.55,
  38.74,
  runtime,
]
const brace = {
  ...seat,
  lean: [0.23, 0.31, -0.1],
  look: [-0.145, -0.46, 0.07],
  grip: [-1.89, 0.278, 0.696],
  axis: [-0.36, -0.136, 0.91],
  free: [2.137, 1.054, 1.571],
}
const spring = {
  ...rear,
  lean: [0.531, -0.217, 0.04],
  look: [-0.48, 0.21, 0],
  grip: [-2.084, 0.366, 0.696],
  axis: [-0.08, -0.5, 0.85],
  free: [1.818, 1.368, 1.577],
}
const launch = {
  ...leap,
  lean: [-0.084, 0.132, 0.111],
  look: [-0.348, -0.311, -0.074],
  axis: [-0.178, -0.791, 0.73],
  grip: [-2.06, 0.691, 1.377],
  left: [1.46, -2.74, -1.139],
  right: [-1.24, -2.487, -0.1],
}
const summit = {
  ...high,
  lean: [-0.268, -0.102, -0.15],
  look: [0.419, 0.16, 0.106],
  grip: [-0.189, 4.248, 0.405],
  axis: [-0.09, -0.305, -0.936],
  roll: 1.42,
  right: [-1.39, -1.451, 1.335],
  left: [1.529, -2.718, -1.743],
}
const dive = {
  ...plunge,
  lean: [0.42, -0.243, -0.18],
  look: [0.061, 0.183, 0.23],
  left: [1.334, -3.194, -0.591],
  right: [-1.364, -1.359, 1.309],
  grip: [-0.16, 4.04, 0.724],
}
const rest = {
  ...finish,
  lean: [0.227, 0.227, -0.113],
  look: [0.251, -0.322, 0.144],
  axis: [-0.478, -0.154, 0.861],
}
const poses = [
  [0, brace],
  [3.76, { ...brace, look: [-0.074, -0.45, 0.06] }],
  [4.59, brace],
  [5.78, seat],
  [6.12, charge],
  [6.415, rear],
  [7.13, spring],
  [8.72, spring],
  [9.045, { ...spring, grip: [-2.288, 1.393, 0.85] }],
  [9.28, { ...spring, grip: [-2.257, 1.486, 0.937] }],
  [9.938, { ...rear, axis: [-0.44, -0.496, 0.812] }],
  [10.636, spring],
  [11.151, launch],
  [13.227, launch],
  [13.786, { ...launch, free: [2.29, 1.813, -0.285] }],
  [14.38, leap],
  [17.352, leap],
  [17.961, take],
  [18.467, summit],
  [20.469, summit],
  [21.021, { ...high, axis: [0.06, -0.103, -0.99] }],
  [22.688, high],
  [23.725, dive],
  [24.39, plunge],
  [26.16, plunge],
  [27.881, dive],
  [28.767, plunge],
  [28.916, swing],
  [contact, chop],
  [29.309, chop],
  [29.695, down],
  [32.91, down],
  [38.414, rest],
  [40.14, rest],
  [41.722, finish],
  [44, { ...finish, look: [0.076, -0.531, -0.01] }],
]
export function direct(t) {
  t = Math.max(0, Math.min(t, runtime))
  const shot = Math.min(
    cuts.length - 2,
    cuts.findLastIndex((v) => v <= t),
  )
  const a = cuts[shot],
    u = ramp(t, a, cuts[shot + 1]),
    elapsed = t - a
  // Keep the grip behind the brow during the eye close-up. The forward
  // swing starts in the following wide shot.
  const pose = track(shot === 18 ? Math.min(t, 26.9) : t, poses)
  const lift = ease(ramp(t, 6.047, 6.442)),
    fly = ease(ramp(t, 6.312, 6.81))
  const tilt = lift * (1 - ease(ramp(t, 7.08, 7.57)) * 0.317)
  const gait = t < 5.83 ? t * 0.074 : t < 6.53 ? 0.431 + (t - 5.83) * 1.36 : 1.38 + (t - 6.53) * 0.267
  const pitch = -0.536 * tilt + 0.012 * Math.sin(gait * 11.25),
    mount = [0, 2.77 + 0.039 * Math.sin(t * 2.5) + lift * 1.155, -0.052]
  const rider = [
    0,
    mount[1] + 1.05 * Math.cos(pitch) + 0.235 * Math.sin(pitch),
    mount[2] + 1.05 * Math.sin(pitch) - 0.235 * Math.cos(pitch),
  ]
  pose.lean[0] += pitch * 0.437 * (1 - ramp(t, 13.24, 13.62))
  pose.look[0] += 0.012 * Math.cos(t * 4)
  if (shot === 5) {
    pose.lean = [0.237, 0.12, -0.08]
    pose.look = [0.13, 0.144, 0.015]
  }
  if (t > 13.17) {
    const f = ease(ramp(t, 13.17, 13.937))
    mount[1] -= 16 * f
    mount[2] -= 3 * f
    rider[1] = track(t, [
      [13.17, 4.801],
      [13.951, 7.702],
      [17.584, 8.356],
      [20.02, 7.99],
      [22.279, 7.749],
      [24.486, 6.5],
      [28.805, 5.227],
      [contact, 2.475],
      [29.309, 2.475],
      [29.683, 2.219],
      [34, 2.219],
      [38.4, 3.744],
    ])
    rider[2] = track(t, [
      [13.17, -0.635],
      [13.97, 1.26],
      [24, 1.25],
      [28.76, -4.631],
      [contact, 0],
    ])
  }
  if (shot === 25) {
    mount.splice(0, 3, -2.677, 3.431, -2.22)
  }
  const enemy = [0, 0, 7.478],
    y = rider[1],
    z = rider[2]
  let camera,
    offset = [0, 0],
    focus = '',
    sky = 'storm',
    heat = 0,
    exposure = 1,
    chargeLight = 0
  const cut = (A, B = A, q = ease(u)) => (camera = mix(A, B, q))
  switch (shot) {
    case 0: // Held two-shot, the horse frames the left edge
      cut(
        [9.171, 5.51, 8.47, 0.338, 5.509, 1.25, 34.3, -0.087],
        [4.86, 6.39, 7.82, 0.31, 6.19, 1.31, 30.06, -0.022],
      )
      offset = [57, -63]
      break
    case 1:
      cut(
        [-5.794, 3.966, -11.276, 0, 4.312, -0.91, 36.4, -0.04],
        [-5.42, 3.635, -10.97, 0, 4.245, -0.878, 36.4, -0.06],
      )
      offset = [271, 50]
      break
    case 2: {
      const f = 1 - (1 - u) ** 3
      cut(
        [-5.42, 3.635, -10.97, 0, 4.245, -0.878, 36.4, -0.06],
        [-12.55, -15, -59, 0, 4.98, 0, 40, -0.073],
        f,
      )
      offset = mix([271, 50], [-61, -304], f)
      break
    }
    case 4:
      focus = 'fist'
      cut([-2.515, 0.938, 1.673, 0, 0, 0, 29, -0.473], [-2.189, 0.27, 1.004, 0, 0, 0, 32, -0.183])
      offset = [67, -28]
      break
    case 5:
      cut(
        [3.937, 3.557, 4.002, 0, 6.095, 1.303, 34, 0.219],
        [10.332, 4.378, 7.453, 0, 5.775, 0.931, 36, 0.19],
        ease(ramp(u, 0, 0.363)),
      )
      offset = [24, -32]
      break
    case 6:
      focus = 'crest'
      cut([-2.412, -1.013, -1.859, 0, 0, 0, 34, 0.373], [-2.197, -0.885, -1.62, 0, 0, 0, 34, 0.356])
      chargeLight = ease(ramp(u, 0.147, 0.29))
      offset = [-94, -4]
      break
    case 7:
      cut(
        [-10.353, 2.193, -6.734, 0, y + 1.64, z, 38, 0.286],
        [-14.92, -1.989, -9.392, 0, y + 2.263, z, 45, 0.182],
        u,
      )
      offset = [72 - 241 * u, 115 - 265 * u - u ** 6 * 474]
      chargeLight = 0.693
      break
    case 9:
      cut([0, 2, 14, 0, y, 0, 41, 0])
      break
    case 10:
      sky = 'dawn'
      cut(
        [16.782, y - 3, z + 20.924, 0, y + 2.8, z, 40, -0.151],
        [13.436, y - 1, z + 17.2, 0, y + 2.46, z, 38, -0.12],
      )
      offset = [-59, -165 + 119 * u]
      exposure = 0.558
      break
    case 11:
      cut(
        [-5.132, y - 0.62, z + 5.744, 0, y - 0.19, z, 33, 0.261],
        [-4.643, y + 1.556, z + 4.376, 0, y + 2.937, z, 33, 0.119],
        ease(ramp(u, 0.01, 0.74)),
      )
      offset = [61, -39]
      chargeLight = 0.311
      break
    case 12:
      cut(
        [7.897, y + 2.672, z - 5.77, 0, y + 3.062, z, 33, -0.19],
        [8.427, y + 2.577, z - 6.17, 0, y + 2.554, z, 34, -0.177],
      )
      offset = [112, -49]
      break
    case 13:
      cut(
        [15.631, y - 9.985, z + 12.392, 0, y + 2, z, 46, -0.203],
        [12.1, y - 8.048, z + 9.68, 0, y + 2, z, 46, -0.256],
      )
      offset = [42, -84]
      exposure = 0.28
      break
    case 14: {
      const v = u * 0.59
      cut(
        [6.71, y - 9.534, z + 12.162, 0, y + 1.241, z, 45, -0.288],
        [1.616, y + 1.137, z + 3.659, 0, y + 2.346, z, 43, 0.175],
        v ** 1.43,
      )
      exposure = 0.514 + v * 0.535
      offset = [102 - 132 * v, -26]
      break
    }
    case 15:
      cut(
        [2.993, y - 0.435, z + 5.732, 0, y + 1.796, z, 48, 0.187],
        [-0.337, y + 1.784, z + 4.1, 0, y + 2.422, z, 41, 0.395],
        u,
      )
      break
    case 16:
    case 18:
      focus = 'face'
      if (shot === 16)
        cut([-1.526, 0.253, 2.375, 0, 0, 0, 29, -0.416], [-0.127, 0.121, 1.57, 0, 0, 0, 22, 0.066], u * u)
      else
        cut(
          [-0.372, -0.414, 1.873, 0, 0, 0, 24, -0.056],
          [0.017, 0.039, 2.229, 0, 0, 0, 32, 0.021],
          ease(ramp(u, 0, 0.577)),
        )
      exposure = shot === 16 ? 1.02 : 0.646
      offset = shot === 16 ? [87 - 275 * u, -11] : [0, -27]
      break
    case 17:
      cut(
        [-8.282, 12.11, -12.31, 0, 2.12, 7.418, 33, -0.081],
        [-2.538, 5.41, 1.696, 0, 2.815, 7.16, 38, 0.054],
        u ** 2.6,
      )
      offset = [-178 + 151 * u, -53]
      break
    case 20:
      cut(
        [20.38, 2.89, 4.106, 0, 4.921, 4.438, 37, -0.084],
        [16.918, 2.518, 4.61, 0, 3.129, 4.708, 36, -0.041],
      )
      offset = [0, -17]
      heat = 0.261
      break
    case 21:
    case 22:
      cut(
        [8.358, 2.096, -5.973, 0, 2.91, 5.932, 43, -0.051],
        [6.738, 3.175, -4.532, 0, 2.81, 6.129, 42, -0.034],
      )
      offset = [-121, -19]
      heat = 0.56
      break
    case 23:
      cut(
        [-6.152, 4.251, -4.742, 0, 2.718, 7.136, 37, -0.082],
        [-3.524, 3.662, -5.61, 0, 2.42, 7.647, 39, 0.05],
      )
      heat = 0.87
      break
    case 25:
      sky = 'dawn'
      heat = 0.624
      cut(
        [-4.016, 3.41, 6.954, 0, 4.363, 0.085, 31, -0.126],
        [-3.712, 4.8, 7.237, 0, 5.966, 0, 33, -0.038],
        ease(ramp(u, 0.068, 0.788)),
      )
      offset = [77, -45]
      break
  }
  return {
    shot,
    t,
    u,
    elapsed,
    camera,
    pose,
    rider,
    mount,
    pitch,
    gait,
    enemy,
    rear: tilt,
    fly,
    sky,
    offset,
    focus,
    heat,
    exposure,
    chargeLight,
  }
}
