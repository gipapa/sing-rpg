import { drawArmorCrest } from './legends.js';
import { HERO, eases, glow, rand, sigil, smooth, span, spark, stroke } from './spell-fx.js';

const [heroX, groundY] = HERO;
const burstAt = 720;
const end = 1140;

export const armorChargePlan = {
  duration: end,
  shots: [
    [0, '裝甲集氣', [heroX + 8, groundY - 17, 3.2, 0], [heroX + 2, groundY - 18, 5.1, 0], 'smooth'],
    [burstAt, '裝甲爆發', [heroX + 2, groundY - 18, 5.1, 0], [heroX + 30, groundY - 23, 2.6, 0], 'out']
  ],
  attack: [0, 0],
  impact: end,
  close: [[0, burstAt]],
  lines: [],
  flashes: [],
  shake: t => t < burstAt ? 0 : 1.6 * (1 - span(t, burstAt, burstAt + 160)),
  pose(t, w, reduced) {
    const brace = smooth(t, 0, 480) * (1 - smooth(t, burstAt, burstAt + 180));
    const motion = reduced ? .3 : 1;
    return { hero: { dx: -2 * brace * motion, dy: 3 * brace * motion, angle: .42 - .38 * brace * motion, lean: -.12 * brace * motion } };
  },
  back(c, t, w, { armor, reduced }) {
    const charge = smooth(t, 0, 560);
    const release = span(t, burstAt, end);
    const fade = 1 - eases.smooth(release);
    c.save();
    c.globalAlpha = .5 * charge * fade;
    c.fillStyle = '#0b1423';
    c.fillRect(-500, -400, 1500, 900);
    const radius = 6 + 25 * charge + 78 * eases.out(release);
    sigil(c, heroX, groundY + 1, radius, reduced ? 0 : t / 500, armor.color, .8 * charge * fade);
    glow(c, heroX, groundY - 19, 20 + 15 * charge + 50 * release, armor.color, .4 * charge * fade);
    c.restore();
  },
  front(c, t, w, { armor, reduced, pose }) {
    const x = heroX + pose.hero.dx + 1;
    const y = groundY + pose.hero.dy - 19;
    const charge = smooth(t, 0, 560);
    const release = span(t, burstAt, end);
    const fade = 1 - release;
    c.save();
    c.globalCompositeOperation = 'lighter';
    if (t < burstAt) {
      glow(c, x, y, 5 + 8 * charge, armor.color, .27 * charge);
      c.globalAlpha = .46 * charge;
      drawArmorCrest(c, armor, x - 2, y - 2, 1);
      for (let i = 0; i < (reduced ? 9 : 30); i++) {
        const angle = rand(i, 10) * Math.PI * 2 + (reduced ? 0 : t / 350);
        const pull = span(t, rand(i, 11) * 320, 670);
        const distance = 7 + (12 + rand(i, 12) * 41) * (1 - eases.in(pull));
        const alpha = Math.sin(Math.PI * pull) ** 1.4 * .72;
        spark(c, x + Math.cos(angle) * distance, y + Math.sin(angle) * distance * .76, .8 + rand(i) * .75, armor.color, alpha);
      }
    } else {
      const radius = 7 + (reduced ? 36 : 72) * eases.out(release);
      glow(c, x, y, radius * .66, armor.color, .75 * fade ** 3);
      c.globalAlpha = .84 * fade;
      c.strokeStyle = armor.color;
      c.lineWidth = 1 + 2 * fade;
      c.beginPath();
      c.ellipse(x, y, radius, radius * .78, 0, 0, Math.PI * 2);
      c.stroke();
      for (let i = 0; i < (reduced ? 8 : 24); i++) {
        const angle = rand(i, 15) * Math.PI * 2;
        const dx = Math.cos(angle), dy = .8 * Math.sin(angle);
        const reach = radius * (.65 + .7 * rand(i, 16));
        const trail = reach - (4 + 13 * rand(i, 17)) * fade;
        c.globalAlpha = (.3 + .7 * rand(i, 18)) * fade;
        stroke(c, armor.color, 1 + rand(i), [x + dx * trail, y + dy * trail, x + dx * reach, y + dy * reach]);
      }
    }
    c.restore();
  }
};
