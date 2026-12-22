import { contact, ramp, ease, sat } from './director.js'

const tau = Math.PI * 2,
  cyan = '#da80ff',
  ice = '#d8ffff'
const rand = (i) => {
  let x = Math.sin(i * 327.137 + 77.17) * 19755.174
  return x - Math.floor(x)
}
const fract = (x) => x - Math.floor(x)
function poly(c, color, ...xy) {
  c.fillStyle = color
  c.beginPath()
  c.moveTo(xy[0], xy[1])
  for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1])
  c.closePath()
  c.fill()
}
function veil(c, color, opacity) {
  if (opacity <= 0) return
  c.save()
  c.globalAlpha = sat(opacity)
  c.fillStyle = color
  c.fillRect(0, 0, 1280, 720)
  c.restore()
}
function glow(c, x, y, r, color, alpha = 1, flat = 1) {
  if (!Number.isFinite(x + y) || r < 0.1 || alpha <= 0 || Math.abs(x) > r + 2250 || Math.abs(y) > r + 1720)
    return
  c.save()
  c.translate(x, y)
  c.scale(1, flat)
  c.globalCompositeOperation = 'lighter'
  c.globalAlpha = sat(alpha)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r)
  g.addColorStop(0, color)
  g.addColorStop(0.28, color + '9b')
  g.addColorStop(1, color + '00')
  c.fillStyle = g
  c.fillRect(-r, -r, 2 * r, 2 * r)
  c.restore()
}
function gleam(c, x, y, r, col, a = 1) {
  glow(c, x, y, r, col, a * 0.75)
  glow(c, x, y, r * 3.8, col, a, 0.026)
  glow(c, x, y, r * 0.43, '#fff9e3', a)
  glow(c, x, y, r * 0.84, '#ffffff', a, 0.06)
}
function bolt(c, x, y, X, Y, t, scale = 1, col = cyan) {
  c.save()
  c.beginPath()
  c.moveTo(x, y)
  const n = 29,
    dx = X - x,
    dy = Y - y,
    len = Math.hypot(dx, dy) || 1
  for (let i = 1; i <= n; i++) {
    const u = i / n,
      f = Math.sin(u * 3.142) * (rand(i + Math.floor(t * 21)) - 0.5) * scale * 92
    c.lineTo(x + dx * u + (dy / len) * f, y + dy * u - (dx / len) * f)
  }
  c.globalCompositeOperation = 'lighter'
  for (const [w, a, s] of [
    [17, 0.16, col],
    [7, 0.43, col],
    [2.4, 0.92, ice],
  ]) {
    c.strokeStyle = s
    c.lineWidth = w * scale
    c.globalAlpha = a
    c.stroke()
  }
  c.restore()
}
function shards(c, x, y, t, power) {
  if (t < 0 || t > 1.6) return
  for (let i = 1; i < 96; i++) {
    const a = t * (1.03 + rand(i * 0.151) * 0.448),
      v = rand(i * 31.8)
    const X = x + a * (rand(i) * 2 - 1) * 1244 * power,
      Y = y + power * (a * a * 900 - a * (345 + v * 1183))
    if (Y > 824 || X < -86 || X > 1372) continue
    const r = (3 + rand(i * 72) ** 4 * 42) * power
    c.save()
    c.translate(X, Y)
    c.rotate(a * 11 + i)
    poly(c, '#21132a', -r, -r * 0.31, -r * 0.48, -r, r * 0.7, -r * 0.511, r, r * 0.41, -r * 0.17, r * 0.92)
    poly(c, '#814034', -r, -r * 0.31, -r * 0.48, -r, r * 0.7, -r * 0.511, r * 0.29, 0)
    poly(c, '#f6984f', -r, -r * 0.31, -r * 0.48, -r, r * 0.7, -r * 0.511, -r * 0.45, -r * 0.684)
    c.restore()
  }
}
function embers(c, t, k = 1) {
  c.save()
  c.globalCompositeOperation = 'lighter'
  for (let i = 1; i <= 116; i++) {
    const x = fract(rand(i) + t * 0.035) * 1280,
      y = fract(rand(i * 19.3) - t * (0.074 + rand(i * 6) * 0.228)) * 720
    const r = (1 + rand(i * 22) ** 5 * 8) * k
    c.globalAlpha = 0.87 * rand(i * 3)
    poly(c, '#ff853a', x, y, x + r * 0.56, y - r * 1.712, x + r * 0.13, y - r * 3.41, x - r * 0.51, y - r)
  }
  c.restore()
}
function cloud(c, sprite, x, y, r, alpha, angle = 0, ratio = 1) {
  if (r < 1 || alpha <= 0 || x + r * 1.5 < 0 || x - r * 1.5 > 1280 || y - r * 1.5 > 720 || y + r * 1.5 < 0)
    return
  c.save()
  c.globalAlpha = sat(alpha)
  c.translate(x, y)
  c.scale(1, ratio)
  c.rotate(angle)
  c.drawImage(sprite, -r, -r, 2 * r, 2 * r)
  c.restore()
}
function dust(c, p, x, y, age, rise = 1, n = 20) {
  for (let i = 1; i <= n; i++) {
    const f = age - rand(i + 82) * 0.17
    if (f <= 0) continue
    const flow = (rand(i * 4) - 0.5) * 2,
      w = (61 + rand(i * 3.1) * 240) * Math.sqrt(f + 0.01)
    cloud(
      c,
      p.dust,
      x + flow * 641 * Math.sqrt(f),
      y - (168 + 203 * rand(i * 9.2)) * rise * Math.sin(Math.min(1, f * 0.618) * 1.853),
      w,
      0.84 * (1 - ramp(f, 0.788, 2.1)),
      i * 0.65 + f * flow,
      0.54 + rand(i * 4) * 0.482,
    )
  }
}
function burst(c, p, x, y, age, scale) {
  for (let i = 0; i < 12; i++) {
    const a = age - rand(i) * 0.384
    if (a < 0) continue
    const q = Math.sqrt(a * 1.7),
      r = (98 + rand(i * 7.1) * 289) * scale
    const X = x + Math.cos(i * 2.4) * q * 193 * scale,
      Y = y + (Math.sin(i * 2.4) * q * 157 - a * 135) * scale
    cloud(c, p.flame, X, Y, r * q, 0.98 * (1 - ramp(a, 0.815, 1.862)), i * 2.4 + a * 0.346)
  }
  glow(c, x, y, scale * 644 * sat(age * 7), '#ff9a19', 1 - ramp(age, 0.614, 1.54))
  glow(c, x, y, scale * 363 * sat(age * 10), '#ffec7b', 1 - ramp(age, 0.531, 1.49))
}
function rays(c, x, y, t, k, color = '#ffffff') {
  if (k <= 0) return
  c.save()
  c.translate(x, y)
  for (let i = 0; i < 144; i++) {
    c.rotate(2.4)
    const f = fract(rand(i * 1.3) + t * (1.2 + rand(i) * 3.262))
    const r = 115 + f * 676,
      w = rand(6 * i) ** 3 * 17 + 2
    c.globalAlpha = k * (0.107 + rand(4 * i) * 0.542)
    poly(c, color, r, 0, r + 644, -w, r + 626, w)
  }
  c.restore()
}
function streaks(c, t, alpha, angle, color = '#a7baff') {
  c.save()
  c.translate(640, 360)
  c.rotate(angle)
  for (let i = 0; i < 287; i++) {
    const x = rand(i * 1.2) * 1620 - 810,
      y = fract(rand(i) + t * (1 + rand(i * 7))) * 2560 - 1390
    c.globalAlpha = alpha * rand(8 * i) ** 2
    poly(c, color, x, y, x + 1 + rand(i * 16) * 4, y + 531, x, y + 756)
  }
  c.restore()
}
function beam(c, x, y, X, Y, w, alpha) {
  const l = Math.hypot(X - x, Y - y)
  if (!Number.isFinite(l) || l > 4800 || l < 1 || alpha <= 0) return
  c.save()
  c.globalCompositeOperation = 'lighter'
  c.translate(x, y)
  c.rotate(Math.atan2(Y - y, X - x))
  c.globalAlpha = sat(alpha)
  for (const [f, col] of [
    [2.13, '#7433ff29'],
    [1.41, '#803cfd79'],
    [0.96, '#c458ffd2'],
    [0.646, '#ffcbff'],
    [0.49, '#ffffff'],
  ]) {
    const r = f * w
    poly(
      c,
      col,
      0,
      0,
      l * 0.09,
      -r * 0.33,
      l * 0.47,
      -r * 0.57,
      l,
      -r,
      l,
      r,
      l * 0.34,
      r * 0.526,
      l * 0.08,
      r * 0.319,
    )
  }
  c.restore()
  gleam(c, x, y, w * 0.689, cyan, alpha)
}
function storm(c, d, p) {
  const { t, shot, u } = d
  const spin = shot === 13
  c.save()
  c.translate(640, 360)
  c.rotate(spin ? -0.284 * u : Math.sin(shot * 8) * 0.053)
  const a = 1.076 + Math.sin(t * 0.61) * 0.041
  c.scale(a, a)
  c.drawImage(p.storm, -899 - 91 * Math.sin(t * 0.187), -496 + 27 * Math.cos(t * 0.518), 1798, 1033)
  c.restore()
  if (shot <= 8) {
    for (let i = 0; i < 5; i++) {
      const v = fract(rand(i) + t * 0.033)
      cloud(c, p.dust, v * 2211 - 418, 556 + Math.sin(i * 43 + t * 0.591) * 179, 657, 0.154, i * 1.788, 0.634)
    }
    for (const time of [1.47, 5.712, 7.242, 8.245, 10.083, 13.592, 14.732]) {
      const a = t - time
      if (a < 0 || a > 0.366) continue
      const x = rand(time) * 959 + 162
      if (a < 0.164) {
        bolt(c, x, 0, x - 135, 716, time, 1.085, '#8e94ff')
        bolt(c, x - 35, 196, x + 174, 457, time, 0.443, '#ad9afa')
      }
      veil(c, '#a9abff', 0.31 * Math.exp(-a * 9))
    }
  }
}
export function background(c, d, p) {
  const { t, shot, u, sky, jet, center } = d
  if (shot === 17) {
    c.fillStyle = '#36272b'
    c.fillRect(0, 0, 1280, 720)
    const k = 1.16 + 0.958 * u ** 4
    c.save()
    c.translate(...d.core)
    c.scale(k, k)
    c.drawImage(p.terrain, -832, -511, 1697, 1034)
    c.restore()
    const g = c.createLinearGradient(0, 0, 0, 720)
    g.addColorStop(0, '#0a080bd9')
    g.addColorStop(0.443, '#291d2540')
    g.addColorStop(1, '#e4d1ce33')
    c.fillStyle = g
    c.fillRect(0, 0, 1280, 720)
    rays(c, ...d.core, t, ramp(u, 0.497, 0.998), '#190e1c')
  } else if (shot >= 20 && shot <= 23) {
    c.fillStyle = shot >= 23 ? '#fffef1' : '#ffdf8b'
    c.fillRect(0, 0, 1280, 720)
    if (shot <= 22) {
      c.drawImage(p.terrain, -20, 396, 1320, 388)
      c.drawImage(p.storm, 0, -479, 1280, 907)
      veil(c, '#ffd461', 0.39)
      glow(c, 495, 91, 1022, '#ffd67a', 1)
      for (let i = 0; i < 11; i++)
        cloud(c, p.dust, 128 * i, 365 + Math.sin(i * 5.62) * 47, 294, 0.89, 0.1 * t + i)
      if (t >= contact) {
        const h = t - contact
        dust(c, p, 579, 658, h * 1.106, 1.62, 32)
        shards(c, 589, 618, h, 1.271)
        const [gx, gy] = d.grip,
          theta = Math.atan2(d.tip[1] - gy, d.tip[0] - gx)
        if (shot === 20) {
          c.save()
          c.translate(gx, gy)
          c.rotate(theta)
          c.globalAlpha = 1 - ramp(h, 0.118, 0.511)
          for (let i = 0; i < 8; i++) {
            c.beginPath()
            c.moveTo(0, 0)
            c.arc(0, 0, 1054 - i * 52, 0, 1.727 - i * 0.204)
            c.fillStyle = i < 3 ? '#5dafff49' : '#fffff3e1'
            c.fill()
          }
          c.restore()
        }
      }
    } else if (shot === 23) burst(c, p, ...d.core, u, 0.684)
  } else if (shot === 14 || shot === 15 || shot === 16 || shot === 18) {
    c.fillStyle = shot === 18 ? '#160721' : '#5d105a'
    c.fillRect(0, 0, 1280, 720)
    if (shot === 18) streaks(c, t, 0.931, 0.003, '#db45ff')
    else {
      glow(c, 566, 262, 836, '#fe459e', 1)
      rays(c, 566, 262, t, 0.985)
      for (let i = 0; i < 5; i++)
        beam(
          c,
          528,
          297,
          567 + 1240 * Math.cos(i * 2.4 + t * 0.98),
          253 + 1150 * Math.sin(i * 2.4 + t * 0.98),
          46 + u * 69,
          1,
        )
    }
  } else if (sky === 'dawn') {
    const y = shot === 10 ? -360 : -265
    c.drawImage(p.dawn, -226 + u * 117, y, 1688, 1092)
    glow(c, 623, 286, 801, '#ff9255', shot === 10 ? 0.952 : 0.363)
    if (shot === 10) {
      for (let i = 0; i < 14; i++)
        cloud(c, p.dust, 104 * i - 34, 686 + Math.sin(i) * 32 - 129 * u, 278, 1, i * 0.665, 0.616)
      glow(c, 560, 369, 725, '#ffe8ab', 1, 0.311)
    }
  } else {
    storm(c, d, p)
    if (shot === 9) {
      veil(c, '#150f1f', 0.786)
      streaks(c, t, 0.43, 0)
    }
    if (shot === 11) veil(c, '#0e091c', 0.971 * (1 - ease(ramp(u, 0.073, 0.734))))
    if (shot === 12) {
      veil(c, '#fef4e5', 0.652)
      glow(c, 411, 294, 1116, '#ffe5ad', 0.745)
    }
    if (shot === 13) {
      glow(c, 610, 247, 678, '#fc79ff', 0.95)
      glow(c, 608, 247, 482, '#ffe9dc', 0.78)
      for (let i = 0; i < 3; i++)
        beam(c, 636, 212, 624 + Math.sin(i * 2.094 + u) * 951, 213 + Math.cos(i * 2.094 + u) * 974, 66, u)
    }
  }
  if (shot === 13 || shot === 10) {
    // A dark disc and a double corona behind the raised crescent.
    const radius = shot === 13 ? 219 + 93 * u : 156 + 89 * u
    const x = shot === 13 ? 601 : 602,
      y = shot === 13 ? 245 : 290
    glow(c, x, y, radius * 1.72, '#ff90fc', 0.84)
    c.save()
    c.fillStyle = shot === 13 ? '#774185' : '#170d32'
    c.beginPath()
    c.arc(x, y, radius, 0, tau)
    c.fill()
    for (const [r, w, color] of [
      [radius, 7, '#fff6c7'],
      [radius + 12, 2, '#ffbe73'],
      [radius + 34, 1, '#fff1d8'],
    ]) {
      c.beginPath()
      c.arc(x, y, r, 0, tau)
      c.lineWidth = w
      c.strokeStyle = color
      c.stroke()
    }
    c.restore()
    gleam(c, x + radius * Math.sin(u * 2), y - radius * Math.cos(u * 2), 69, '#ffb54c')
  }
  if (shot === 7) for (const [x, y] of jet) beam(c, x, y, x + 944, y + 1348, 132 * u + 42, 0.96)
  if (shot === 11 || shot === 12) glow(c, ...center, 647, shot === 11 ? '#4564ff' : '#fff6dd', 0.755)
}
function flight(c, d) {
  const { shot, u, t } = d
  if (shot === 9) {
    const f = ramp(u, 0, 0.937),
      x = 623 + Math.sin(f * 15) * 74 * (1 - f),
      y = 790 - 721 * Math.sqrt(f)
    const width = 21 + 104 * Math.sin(f * 3.142) ** 2
    beam(c, x, y, 646, 1125, width, 1 - ramp(u, 0.854, 1))
    glow(c, x, y, width * 1.549, '#1095ff', 1)
    if (u > 0.386 && u < 0.906) {
      bolt(c, x, y, 1276, -127, t, 1.32, '#617fff')
      bolt(c, x, y, -91, 531, t, 1.144, '#6791ff')
      veil(c, '#a2afff', 0.233 + 0.176 * Math.cos(u * 18))
    }
    veil(c, '#080613', ease(ramp(u, 0.852, 0.948)))
    if (u > 0.88) gleam(c, 640, 354, 283 * (1 - ramp(u, 0.88, 1)), cyan)
  }
}
function impact(c, d, p) {
  const {
      t,
      shot,
      u,
      elapsed: e,
      core: [x, y],
    } = d,
    h = t - contact
  if (shot === 20) {
    if (h < 0) {
      const pull = ramp(h, -0.2, 0)
      const [gx, gy] = d.grip
      const [tx, ty] = d.tip
      veil(c, '#180f35', 0.22 + 0.1 * pull)
      glow(c, tx, ty, 151, '#c35aff', 0.76)
      gleam(c, tx, ty, 47, '#ffe196')
      const [ex, ey] = d.edge
      if (Math.abs(ex) + Math.abs(ey) < 4400) {
        // Trace the outer curve from the haft to the projected point.
        c.save()
        c.globalCompositeOperation = 'lighter'
        c.beginPath()
        c.moveTo(tx, ty)
        const dx = ex - tx,
          dy = ey - ty
        c.quadraticCurveTo(tx + dx * 0.5 - dy * 0.43, ty + dy * 0.5 + dx * 0.43, ex, ey)
        for (const [width, color] of [
          [38, '#6f2de83b'],
          [15, '#d180fb85'],
          [4, '#ffe4ff'],
        ]) {
          c.strokeStyle = color
          c.lineWidth = width
          c.stroke()
        }
        c.restore()
        gleam(c, ex, ey, 39, '#e687ff')
      }
      beam(c, gx, gy, tx, ty, 7, 0.32)
      rays(c, x, y, t, 0.23 * pull, ice)
      return
    }
    if (h < 0.083) {
      veil(c, '#150923', 0.51)
      rays(c, x, y, t, 1, ice)
      beam(c, x, y, 1468, -73, 89, 0.9)
      beam(c, x, y, -118, 767, 98, 0.9)
    }
    if (h < 0.434) bolt(c, x + 85, -65, x - 127, 864, t, 2.357, '#5839ff')
    glow(c, x, y, 481, '#a845ff', 0.73 * (1 - ramp(h, 0.105, 0.527)))
    glow(c, x, y, 201, '#ffe4da', 0.68 * (1 - ramp(h, 0.09, 0.284)))
    dust(c, p, 647, 823, h * 1.05, 0.816, 25)
    for (let j = 0; j < 3; j++) {
      const a = ramp(h, 0.025 + j * 0.127, 0.753 + j * 0.12)
      c.save()
      c.globalAlpha = 0.55 * (1 - a)
      c.strokeStyle = '#fff4df'
      c.lineWidth = (1 - a) * 21
      c.beginPath()
      c.ellipse(x, y + 137, 97 + 1141 * a, 27 + 157 * a, -0.096, 0, tau)
      c.stroke()
      c.restore()
    }
    shards(c, x + 90, 724, h - 0.038, 1.47)
    shards(c, 747, 822, h - 0.193, 0.836)
  } else if (shot === 21 || shot === 22) {
    const q = t - 30.14
    for (let i = 0; i < 15; i++)
      cloud(
        c,
        p.dust,
        ((i * 282 + q * 144) % 1700) - 184,
        781 + Math.sin(q * 3 + i) * 71,
        321,
        0.47,
        i + q * 0.34,
        0.863,
      )
    veil(c, '#ffc666', 0.166)
    glow(c, x, y, 452, '#ffdc7a', 0.516)
    if (shot === 22) {
      burst(c, p, x, y, e, 1.331)
      shards(c, x, y, e - 0.05, 1.12)
      burst(c, p, x + 216, y + 64, e - 0.296, 1.2)
      veil(c, '#fffff6', 0.82 * ease(ramp(u, 0.66, 1)))
    }
  } else if (shot === 23) {
    veil(c, '#fff2ad', 0.355)
    if (u < 0.677) bolt(c, x - 51, y - 118, x + 98, y + 156, t, 0.573, '#7055ee')
    if (u > 0.312) burst(c, p, x + 91, y - 24, u - 0.312, 0.794)
    veil(c, '#fffefa', 1 - ramp(u, 0, 0.127) + ramp(u, 0.834, 1))
  }
}

function endTitle(c, u) {
  c.save()
  c.textAlign = 'center'
  c.lineJoin = 'round'
  c.lineWidth = 7
  c.strokeStyle = '#391022'
  for (const [s, x, y, a] of [
    ['逸騎', 1108, 113, 0.207],
    ['刀閃', 1002, 231, 0.508],
  ]) {
    for (let i = 0; i < s.length; i++) {
      const q = ease(ramp(u, a + 0.049 * i, a + 0.097 + 0.049 * i))
      if (!q) continue
      c.save()
      c.translate(x, y + i * 119)
      c.rotate(-0.074)
      c.globalAlpha = q
      c.scale(1.95 - 0.95 * q, 1.95 - 0.95 * q)
      c.font = '900 112px "BiauKai","Kaiti TC","STKaiti","Noto Serif CJK TC",serif'
      c.shadowColor = '#ce2b08'
      c.shadowBlur = 15
      c.shadowOffsetY = 6
      c.strokeText(s[i], 0, 0)
      c.fillStyle = '#fffbea'
      c.fillText(s[i], 0, 0)
      c.restore()
    }
  }
  c.restore()
}
export function foreground(c, d, p) {
  const { t, shot, u, eyes, elapsed: e } = d
  if (shot <= 1 || shot === 5) {
    c.save()
    c.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 54; i++) {
      const z = rand(i + 11)
      const x = fract(rand(i * 11.41) - t * (0.13 + 0.28 * z)) * 1470 - 95
      const y = 738 * rand(i * 17) - 47 * Math.sin(t * 1.44 + i)
      const size = 0.7 + z * z * 3
      c.globalAlpha = 0.24 + 0.53 * z
      poly(c, '#ffbc55', x, y, x + size * 5, y + size * 1.8, x + size, y + size * 0.9)
    }
    c.restore()
  }
  if (shot === 0) {
    for (const pt of eyes) gleam(c, ...pt, 22, '#ff9416', 0.736)
    veil(c, '#ffe8c7', 0.19 * (1 - ramp(u, 0, 0.088)))
  }
  if (shot === 2) {
    const age = t - 6.174
    dust(c, p, 979, 741, age, 0.905)
    shards(c, 945, 765, age, 0.731)
  }
  if (t > 7.15 && t < 14.492) streaks(c, t, 0.137, -0.466, '#e2dcff')
  if (shot === 4 || shot === 5) {
    const f = ramp(t, 9.179, 10.096)
    if (f > 0 && f < 1) {
      const x = 1827 * f - 441
      poly(c, '#1c102d', x - 864, 0, x - 663, 726, x + 656, 726, x + 211, 0)
      poly(c, '#52234a', x - 720, 0, x - 438, 400, x + 345, 657, x - 336, 262)
      poly(c, '#ac1c30', x - 821, 77, x - 184, 575, x + 133, 726, x - 456, 534)
    }
  }
  if (shot === 6) {
    const q = ease(ramp(u, 0.126, 0.312))
    for (const [x, y] of d.jet) {
      gleam(c, x, y, 175 * q, cyan)
      if (q > 0.2) {
        for (let j = 0; j < 5; j++) {
          const a = t * 5 + j * 1.257
          beam(c, x, y, x + 376 * Math.cos(a), y + 289 * Math.sin(a), 4.9, 0.714)
        }
        glow(c, x, y, 335, '#16aebe', 0.58)
      }
    }
    veil(c, ice, 0.396 * (1 - ramp(u, 0.266, 0.492)) * q)
  }
  if (shot === 7) for (const [x, y] of d.jet) gleam(c, x, y, 73, cyan)
  flight(c, d)
  if (shot === 10) {
    glow(c, 601, 198, 990, '#ffcf99', 0.587, 0.273)
    veil(c, '#fffff3', 0.69 * (1 - ramp(u, 0.067, 0.842)))
  }
  if (shot === 11 || shot === 12) {
    gleam(c, ...d.emitter, 113, cyan)
    if (u < 0.581 && shot === 11) bolt(c, 125, 791, 1148, -144, t, 1.947, '#3452ff')
    if (shot === 12) {
      veil(c, '#ffefdc', 0.224)
      glow(c, 273, 694, 943, '#ffceab', 0.46)
    }
  }
  if (shot === 13 || shot === 14) {
    const a = ramp(t, 22.411, 23.27)
    c.save()
    c.lineWidth = 6
    c.strokeStyle = '#fffffdbc'
    c.globalAlpha = 1 - a
    c.beginPath()
    c.arc(628, 254, 774 * a, 0, tau)
    c.stroke()
    c.restore()
  }
  if (shot === 15 || shot === 16) rays(c, 684, 304, t, 0.547)
  if (shot === 16 || shot === 18) {
    if (shot === 18) {
      veil(c, '#6d026d', 0.182)
      streaks(c, t, 0.34, 0.06, '#f13ad1')
      for (let i = 0; i < (Math.sin(t * 15) > 0.2 ? 5 : 1); i++) {
        const a = rand(i + Math.floor(t * 9)) * tau
        bolt(
          c,
          ...eyes[i % 2],
          621 + 931 * Math.cos(a),
          257 + 734 * Math.sin(a),
          t,
          i === 0 ? 1.456 : 0.526,
          '#ff5ef0',
        )
      }
    }
    for (const [x, y] of eyes) gleam(c, x, y, shot === 16 ? 64 : 91, '#ffaf37', 1)
    veil(c, '#fffdf8', ramp(u, shot === 16 ? 0.696 : 0.853, 1))
  }
  if (shot === 17) veil(c, '#fffdf8', 1 - ramp(u, 0, 0.22))
  if (shot >= 20 && shot <= 23) impact(c, d, p)
  if (shot === 25) {
    embers(c, t, 1.5)
    for (const pt of eyes) gleam(c, ...pt, 22, '#ff8009')
    glow(c, 16, 241, 631, '#ff6919', 0.621)
    for (let j = 0; j < 7; j++)
      cloud(c, p.dust, j * 267 - 93 + u * 53, 691 + 41 * Math.cos(j * 4 + u * 4), 322, 0.38, j, 0.599)
    endTitle(c, u)
    veil(c, '#fffef6', 1 - ease(ramp(u, 0, 0.235)))
  }
  const g = c.createRadialGradient(640, 321, 315, 640, 353, 852)
  g.addColorStop(0, '#04021800')
  g.addColorStop(1, '#09041789')
  if (shot !== 23) {
    c.fillStyle = g
    c.fillRect(0, 0, 1280, 720)
  }
}
