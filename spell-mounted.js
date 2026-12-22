import { FOE, HERO, eases, glow, heldClock, mix, oval, rand, recoil, smooth, span, spark, stroke } from './spell-fx.js';

const launch = 1250;
const climb = 4500;
const raise = 8000;
const lock = 10000;
const dive = 11050;
const freeze = 12750;
const impact = 13000;
const aftermath = 15250;
const titleAt = 17000;
const warp = heldClock(freeze, impact, 220);
const impactClock = warp(impact);

// Time, horse position, horse pitch, weapon angle, leg stride.
const ridingKeys = [
  [0, 150, 178, 0, -.97, 0],
  [900, 148, 178, -.08, -.97, -1],
  [launch, 153, 171, -.37, -.93, 1],
  [2200, 173, 116, -.23, -.82, -2],
  [3000, 184, 91, -.10, -.80, 1],
  [4000, 194, 75, -.13, .48, 1],
  [climb, 201, 62, -.34, .31, -1],
  [5900, 207, -30, -.29, -.24, 2],
  [7150, 218, -115, -.16, -.74, -1],
  [raise, 227, -147, -.04, -.95, 0],
  [9650, 233, -154, .04, -.24, 0],
  [dive, 239, -135, .33, -.68, 1],
  [11760, 251, -47, .48, -.65, -1],
  [12380, 269, 88, .51, .33, -2],
  [freeze, 280, 157, .36, 1.16, 0],
  [impact - 1, 280, 157, .36, 1.16, 0],
  [impact, 290, 170, .28, 2.03, 1],
  [13200, 296, 171, .18, 2.10, 1],
  [13750, 330, 178, -.02, 2.20, -2],
  [14550, 345, 178, .02, 1.66, 2],
  [aftermath, 350, 178, 0, 1.14, 0],
  [titleAt, 350, 178, 0, .42, 0]
];

function riderAt(t) {
  const i = ridingKeys.findLastIndex(([start]) => start <= t);
  const [time, ...from] = ridingKeys[i];
  const [next, ...to] = ridingKeys[i + 1] ?? ridingKeys[i];
  const [x, y, pitch, angle, step] = next === time ? from : mix(from, to, smooth(t, time, next));
  return { dx: x - HERO[0], dy: y - HERO[1], pitch, angle, step: Math.round(step) };
}

function bladePoint(pose) {
  const { dx, dy, pitch, angle, step } = pose;
  const handY = -35 + Math.abs(step);
  const bladeAngle = pitch + angle;
  return [
    HERO[0] + dx + 9 * Math.cos(pitch) - handY * Math.sin(pitch) - 6 * Math.cos(bladeAngle) + 28 * Math.sin(bladeAngle),
    HERO[1] + dy + 9 * Math.sin(pitch) + handY * Math.cos(pitch) - 6 * Math.sin(bladeAngle) - 28 * Math.cos(bladeAngle)
  ];
}

function storm(c, t, w, { color, reduced }) {
  const lift = smooth(t, 3200, 5800) * (1 - smooth(t, 11200, freeze));
  const sky = c.createLinearGradient(0, -290, 0, 182);
  sky.addColorStop(0, '#110e2a');
  sky.addColorStop(.52, '#252144');
  sky.addColorStop(.83, '#6a657e');
  sky.addColorStop(1, '#21192b');
  c.save();
  c.globalAlpha = .45 + lift * .49;
  c.fillStyle = sky;
  c.fillRect(-1100, -850, 2600, 1026);

  const clearing = smooth(t, aftermath, titleAt);
  const air = reduced ? 0 : w / 1000;
  c.globalAlpha = (.54 - .15 * clearing) * (.55 + .45 * lift);
  for (let i = 0; i < 30; i++) {
    const x = -410 + i % 10 * 142 + rand(i, 2) * 110 - air * (4 + i % 3 * 2);
    const y = -147 + Math.floor(i / 10) * 76 + rand(i, 3) * 42;
    const width = 37 + rand(i, 4) * 74;
    oval(c, x, y, width, 8 + rand(i, 5) * 10, i % 3 === 0 ? '#594c74' : '#25243f');
    oval(c, x - width * .27, y - 8, width * .63, 8 + rand(i, 6) * 8, '#3f385e');
  }

  if (lift > 0) {
    const moonX = 290, moonY = -206;
    glow(c, moonX, moonY, 76, '#a891dc', .55 * lift);
    c.globalAlpha = lift;
    oval(c, moonX, moonY, 29, 29, '#e7c4ee');
    oval(c, moonX - 3, moonY - 2, 28, 28, '#1b172f');
  }

  const lightningAt = t < climb ? 520 : 5210;
  const lightningAge = t - lightningAt;
  if (!reduced && lightningAge >= 0 && lightningAge < 250) {
    const lightning = 1 - lightningAge / 250;
    const [x, y] = t < climb ? [212, 26] : [284, -154];
    const bolt = [x + 47, y - 120, x + 22, y - 73, x + 39, y - 70, x + 3, y - 31, x + 15, y - 34, x, y];
    c.globalAlpha = lightning * .42;
    stroke(c, '#c2a6ff', 6, bolt);
    c.globalAlpha = lightning * .76;
    stroke(c, '#fff1ff', 1.4, bolt);
  }

  const launchLight = smooth(t, 860, launch) * (1 - smooth(t, 1700, 2850));
  glow(c, HERO[0], HERO[1] - 6, 70, color, .65 * launchLight);
  const age = w - impactClock;
  if (age >= 0) {
    const glowFade = 1 - smooth(age, 1250, 4500);
    glow(c, FOE[0], FOE[1] + 1, 92, color, .6 * glowFade);
    c.globalAlpha = .56 * glowFade;
    stroke(c, '#180e1a', 2, [247, 182, 293, 177, 317, 180, 349, 175, 388, 177, 431, 173]);
  }
  c.restore();
}

function drawSlash(c, t, w, { color, reduced, pose, foeY }) {
  const [x, y] = bladePoint(pose.hero);
  const charge = smooth(t, 7250, 9180) * (1 - smooth(t, freeze, impact));
  const ascent = smooth(t, launch, 2350) * (1 - smooth(t, 7200, raise));
  c.save();
  c.globalCompositeOperation = 'lighter';
  if (ascent > 0) {
    const hx = HERO[0] + pose.hero.dx, hy = HERO[1] + pose.hero.dy - 14;
    const tail = [hx - 8, hy, hx - 20, hy + 42, hx - 23, hy + 82, hx - 31, hy + 120];
    c.globalAlpha = .22 * ascent;
    stroke(c, color, 12, tail);
    c.globalAlpha = .38 * ascent;
    stroke(c, '#ceafff', 2, tail);
  }
  if (charge > 0) {
    glow(c, x, y, 23, '#d0a2fa', .55 * charge);
    spark(c, x, y, 2.6, color, .74 * charge);
  }

  if (t >= 12380 && t < 13900) {
    const tail = Array.from({ length: 13 }, (_, i) => {
      const time = Math.min(13200, Math.max(12380, t - (12 - i) * 33));
      return bladePoint(riderAt(time));
    }).flat();
    const shine = smooth(t, 12380, freeze) * (1 - smooth(t, 13200, 13900));
    c.globalAlpha = .13 * shine;
    stroke(c, '#a778ee', 12, tail);
    c.globalAlpha = .48 * shine;
    stroke(c, color, 3.8, tail);
    c.globalAlpha = .72 * shine;
    stroke(c, '#fff6d5', 1.3, tail);
  }

  const age = w - impactClock;
  if (age >= 0 && age < 2750) {
    const fade = 1 - smooth(age, 0, 2750);
    const radius = 8 + 94 * eases.out(span(age, 0, 870));
    glow(c, FOE[0], foeY, 34 + radius * .2, color, .45 * fade ** 4);
    c.globalAlpha = .61 * fade ** 2;
    c.strokeStyle = color;
    c.lineWidth = 1 + 2 * fade;
    c.beginPath(); c.ellipse(FOE[0], FOE[1], radius, radius * .23, 0, 0, Math.PI * 2); c.stroke();
    const travel = eases.out(span(age, 0, 2750));
    for (let i = 0; i < (reduced ? 8 : 26); i++) {
      const dx = (rand(i, 9) - .4) * (40 + 190 * travel);
      const dy = -rand(i, 10) * (12 + 98 * travel) + 40 * travel ** 3;
      spark(c, FOE[0] + dx, foeY + dy, .65 + rand(i, 11), color, fade * (1 - rand(i, 12) * .4));
    }
  }
  c.restore();
}

export const mountedPlan = {
  async createStage(scene, signal) {
    const { createStage } = await import('./mounted/stage.js');
    if (!signal.aborted) return createStage(scene, signal);
  },
  duration: 19500,
  stillAt: 12850,
  mounted: true,
  attack: [dive, aftermath],
  impact,
  titleAt,
  subtitle: '— 戰馬踏雷・一刃破雲 —',
  shots: [
    [0, '雷雲備戰', [153, 153, 2.8, -.05], [156, 155, 3.3, -.08], 'smooth'],
    [launch, '戰馬躍起', [151, 147, 3.0, -.08], [181, 69, 2.4, -.12], 'smooth'],
    [3000, '拔刃迎風', [184, 67, 3.4, -.10], [202, 41, 3.6, -.04], 'smooth'],
    [climb, '破雲升空', [198, 9, 1.68, -.1], [231, -176, 1.80, -.02], 'smooth'],
    [raise, '高空舉刃', [229, -174, 2.85, -.06], [239, -178, 3.42, .06], 'smooth'],
    [lock, '俯衝鎖敵', [327, 154, 3.15, .05], [333, 157, 3.34, -.02], 'smooth'],
    [dive, '破風俯衝', [240, -179, 2.2, .12], [305, 117, 2.72, .08], 'smooth'],
    [freeze, '停格・刃落一瞬', [308, 141, 2.48, .05], [310, 142, 2.64, .03], 'smooth'],
    [impact, '落刃', [325, 150, 3.18, -.06], [352, 147, 2.28, .01], 'out'],
    [aftermath, '斬擊餘波', [332, 124, 1.59, .02], [338, 122, 1.38, 0], 'smooth'],
    [titleAt, '逸騎刀閃', [333, 110, 1.36, 0], [343, 113, 1.50, 0], 'smooth']
  ],
  close: [[0, launch], [3000, climb], [raise, dive], [freeze, impact + 900]],
  lines: [['v', climb, raise], ['zoom', dive, freeze], ['h', impact, impact + 850]],
  flashes: [[launch, 150, .14, 'color'], [impact, 170, .22, 'color']],
  shake: t => 2.5 * (1 - span(t, launch, launch + 260)) * span(t, launch - 80, launch)
    + 11 * (1 - span(t, impact, impact + 460)) * span(t, impact - 1, impact),
  warp,
  pose(t, w, reduced) {
    return { hero: riderAt(t), foe: recoil(w - impactClock, smooth(t, lock, dive), 76, 19, reduced) };
  },
  back: storm,
  front: drawSlash
};
