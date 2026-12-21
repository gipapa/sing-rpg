import { finalRealm, mountSlot, realms } from './catalog.js';
import { drumStyle } from './drum-spells.js';

// Legendary gear lives outside the regular equipment list and collection counts.
// Loadouts store them as LEGEND_BASE + index so regular ids stay untouched.
export const LEGEND_BASE = 10000;
export const LEGEND_DROP_RATE = 0.2;
export const LEGEND_DAMAGE = 10;

const defs = [
  ['銀角王劍', 'sword', '森冠裁決', '#c6f0b4', '#e9f1f2'],
  ['白潮三叉戟', 'trident', '滄海王令', '#9fe3ea', '#e4f3f2'],
  ['赤爐重鎚', 'hammer', '熔心天墜', '#ffae78', '#8a7b72'],
  ['霜冠長弓', 'bow', '永冬穿星', '#cbe9ff', '#e6f3fb'],
  ['天帆翼槍', 'lance', '蒼穹破陣', '#bfe8c4', '#eef2e6'],
  ['琥珀王刃', 'saber', '砂皇獅吼', '#ffd37a', '#f0dca6'],
  ['伏雷戰鼓', 'drum', '九霄雷奏', '#d8b8ff', '#b98a5e'],
  ['蝕月龍鐮', 'scythe', '終夜月蝕', '#c3a8f0', '#5a4f74']
];

// Field motif shown briefly after a legendary cast: a rising blade of light with sparks.
function legendMotif(c, p, count, color) {
  const rise = Math.min(1, p * 1.6);
  c.fillStyle = color;
  c.fillRect(-1, -12 - rise * 70, 3, rise * 70);
  for (let i = 0; i < count; i++) {
    const t = p * 1.4 - (i % 6) * .08;
    if (t < 0 || t > 1) continue;
    const a = i * 2.39996, r = 10 + t * 50;
    c.fillRect(Math.round(Math.cos(a) * r), Math.round(-40 + Math.sin(a) * r * .5 - t * 20), 2, 2);
  }
}

export const legends = defs.map(([name, shape, spellName, color, metal], index) => ({
  id: LEGEND_BASE + index,
  index,
  name,
  shape,
  color,
  metal,
  country: index,
  boss: realms[index].boss,
  slot: 2,
  type: '傳說武器',
  spell: { id: 'legend-' + index, name: spellName, damage: LEGEND_DAMAGE, duration: 1600, color, count: 24, draw: legendMotif, legend: index }
}));

const armorDefs = [
  ['森冠鹿紋甲', '#a4e89b', '#577a65', ['10001', '11011', '01110', '00100', '00100']],
  ['白潮鱗甲', '#82efff', '#477994', ['00001', '00111', '01101', '11000', '00111']],
  ['熔心赤爐甲', '#ff9e65', '#865752', ['00100', '00110', '01110', '11011', '01110']],
  ['霜冠晶甲', '#a5e7ff', '#6989b4', ['00100', '10101', '01110', '10101', '00100']],
  ['天帆羽甲', '#afffd6', '#59978e', ['10001', '11011', '10101', '01110', '00100']],
  ['砂皇獅紋甲', '#ffce69', '#ad7a45', ['01110', '11011', '10101', '11011', '01110']],
  ['九霄雷紋甲', '#dcc3ff', '#6b579e', ['00110', '01100', '01110', '00110', '01100']],
  ['蝕月龍鱗甲', '#e1a7ff', '#694c7b', ['01100', '11000', '11000', '11101', '01110']]
];

export const legendArmors = armorDefs.map(([name, color, metal, crest], country) => {
  const index = legends.length + country;
  return { id: LEGEND_BASE + index, index, name, color, metal, crest, country,
    boss: realms[country].boss, slot: 0, type: '傳說裝甲' };
});
const mountIndex = legends.length + legendArmors.length;
export const mountedCooldown = 0.75;
export const legendMount = {
  id: LEGEND_BASE + mountIndex, index: mountIndex, name: '戰馬', country: finalRealm,
  boss: realms[finalRealm].boss, slot: mountSlot, type: '傳說坐騎', color: '#e3bd83', metal: '#5c4a65'
};
export const legendEquipment = [...legends, ...legendArmors, legendMount];
export const mountedSetSpell = {
  ...legends[finalRealm].spell,
  id: 'mounted-slash', name: '逸騎刀閃', color: legendMount.color
};

export const isLegendId = (id) => Number.isInteger(id) && id >= LEGEND_BASE && id < LEGEND_BASE + legendEquipment.length;
export const legendOf = (id) => (isLegendId(id) ? legendEquipment[id - LEGEND_BASE] : null);

export function equippedLegend(game, slot = 2) {
  const legend = legendOf(game.loadouts?.[0]?.[slot]);
  return legend?.slot === slot && game.legends?.[legend.index] ? legend : null;
}

export function hasMountedSet(game) {
  return equippedLegend(game, mountSlot) === legendMount
    && equippedLegend(game, 0) === legendArmors[finalRealm]
    && equippedLegend(game, 2) === legends[finalRealm];
}

// A legendary weapon replaces the chosen drum spell; unequipping restores the setting.
export function battleStyle(game) {
  if (hasMountedSet(game)) return { spell: mountedSetSpell, tint: null, color: mountedSetSpell.color };
  const legend = equippedLegend(game);
  return legend ? { spell: legend.spell, tint: null, color: legend.color } : drumStyle(game);
}

export function equipLegend(game, index) {
  const legend = legendEquipment[index];
  if (!legend || !game.legends?.[index]) return false;
  const { slot } = legend;
  const gear = game.loadouts[0];
  if (slot !== mountSlot && legendOf(gear[slot])?.slot !== slot) {
    const previousKey = slot === 2 ? 'weaponBeforeLegend' : 'armorBeforeLegend';
    game[previousKey] = gear[slot];
  }
  gear[slot] = legend.id;
  return true;
}

export function unequipLegend(game, slot = 2) {
  const gear = game.loadouts[0];
  if (legendOf(gear[slot])?.slot !== slot) return;
  if (slot === mountSlot) {
    gear[slot] = -1;
    return;
  }
  const previousKey = slot === 2 ? 'weaponBeforeLegend' : 'armorBeforeLegend';
  const previous = game[previousKey];
  gear[slot] = Number.isInteger(previous) && previous >= 0 && game.owned[previous] ? previous : -1;
  delete game[previousKey];
}

function rollLegendItem(game, item, random) {
  if (!item || random() >= LEGEND_DROP_RATE) return null;
  const { index } = item;
  game.legends ??= {};
  game.legends[index] = (game.legends[index] || 0) + 1;
  return index;
}

// Each legendary reward gets its own roll.
export const rollLegend = (game, country, random = Math.random) => rollLegendItem(game, legends[country], random);
export const rollLegendArmor = (game, country, random = Math.random) => rollLegendItem(game, legendArmors[country], random);
export const rollLegendMount = (game, country, random = Math.random) =>
  rollLegendItem(game, country === finalRealm ? legendMount : null, random);

// Pixel sprite with the grip at the origin, pointing up (-y), like regular weapons.
export function drawLegendWeapon(c, legend, silhouette = false) {
  const { shape, metal, color } = legend;
  const ink = (value) => (silhouette ? '#0b0f17' : value);
  const r = (x, y, w, h, value) => {
    c.fillStyle = ink(value);
    c.fillRect(x, y, w, h);
  };
  const gold = '#d8c27e', dark = '#3a3d48', wood = '#7a5a40';
  if (shape === 'sword') {
    r(-1, 0, 3, 4, dark); r(-1, 4, 3, 1, gold);
    r(-1, -26, 3, 25, metal); r(1, -26, 1, 25, '#ffffff'); r(0, -22, 1, 18, color); r(0, -28, 1, 2, metal);
    // Antler crossguard.
    r(-5, -2, 11, 2, gold); r(-6, -5, 2, 3, gold); r(5, -5, 2, 3, gold);
    r(-8, -7, 2, 3, gold); r(7, -7, 2, 3, gold); r(-4, -6, 1, 2, gold); r(4, -6, 1, 2, gold);
    r(0, -1, 1, 1, '#7fe0a0');
  } else if (shape === 'trident') {
    r(0, -24, 2, 30, '#c8d6d6'); r(-4, -26, 10, 2, metal);
    r(-4, -32, 2, 6, metal); r(0, -35, 2, 9, metal); r(4, -32, 2, 6, metal);
    r(0, -20, 2, 3, color); r(-4, -33, 1, 1, '#fff'); r(4, -33, 1, 1, '#fff');
  } else if (shape === 'hammer') {
    r(-1, -21, 3, 27, '#514447'); r(0, -16, 1, 21, wood);
    for (const y of [-12, -8, -4, 3]) r(-1, y, 3, 1, '#aa8569');
    r(-7, -27, 15, 9, dark); r(-9, -26, 4, 7, '#434754'); r(7, -26, 3, 7, '#242832');
    r(-7, -28, 4, 2, '#c2c9c3'); r(-8, -26, 2, 4, '#82919a');
    r(-5, -26, 10, 2, metal); r(4, -27, 4, 1, '#a9a5a2');
    r(-6, -20, 13, 1, '#855747'); r(-2, -27, 4, 9, '#846343');
    r(-1, -25, 2, 4, '#c27444'); r(-1, -24, 2, 2, color); r(0, -23, 1, 1, '#ffdc8c');
  } else if (shape === 'bow') {
    for (let k = -14; k <= 14; k++) r(-3 + Math.round((k * k) / 40), k - 10, 2, 1, metal);
    r(3, -24, 1, 28, '#f6f6f6'); r(-3, -12, 3, 4, dark); r(-5, -25, 2, 2, color); r(-5, 3, 2, 2, color);
  } else if (shape === 'lance') {
    r(0, -26, 2, 32, '#e0d6c0'); r(-1, -34, 4, 8, metal); r(0, -38, 2, 4, metal);
    r(-5, -24, 4, 2, color); r(3, -24, 4, 2, color); r(-6, -22, 2, 2, color); r(6, -22, 2, 2, color);
  } else if (shape === 'saber') {
    r(-1, 0, 3, 4, dark); r(-4, -1, 9, 2, gold);
    for (let k = 0; k < 24; k++) r(Math.round(k * k / 70), -2 - k, 3, 1, metal);
    for (let k = 4; k < 22; k++) r(Math.round(k * k / 70) + 1, -2 - k, 1, 1, color);
  } else if (shape === 'drum') {
    r(-6, -10, 13, 9, wood); r(-6, -11, 13, 2, metal); r(-6, -2, 13, 2, metal);
    r(-2, -8, 5, 5, color); r(5, -19, 1, 10, '#e8dcc0'); r(4, -20, 3, 2, color);
  } else {
    r(0, -28, 2, 34, dark);
    for (let k = 0; k < 16; k++) r(-k, -30 + Math.round((k * k) / 18), 2, 2, metal);
    for (let k = 2; k < 14; k++) r(-k, -29 + Math.round((k * k) / 18), 1, 1, color);
  }
}

export function drawArmorCrest(c, armor, x, y, size, color = armor.color) {
  c.fillStyle = color;
  armor.crest.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === '1') c.fillRect(x + i * size, y + j * size, size, size);
    }
  });
}

// Chest plate, layered pauldrons and engraved crest in the same pixel grid as the hero.
export function drawLegendArmor(c, armor, silhouette = false) {
  const ink = '#19222e';
  const r = (x, y, w, h, color) => {
    c.fillStyle = silhouette ? '#0b0f17' : color;
    c.fillRect(x, y, w, h);
  };
  r(-6, -24, 13, 13, ink);
  r(-4, -23, 9, 10, armor.metal);
  r(-3, -23, 7, 1, armor.color);
  r(-8, -24, 5, 6, ink);
  r(4, -24, 5, 6, ink);
  for (const x of [-8, 4]) {
    r(x + 1, -23, 4, 3, armor.metal);
    r(x + 1, -23, 3, 1, armor.color);
  }
  r(-3, -13, 7, 3, armor.metal);
  r(-2, -13, 5, 1, armor.color);
  if (!silhouette) drawArmorCrest(c, armor, -2, -21, 1);
}

// The feet use whole-pixel offsets so the horse stays sharp on the field canvas.
export function drawLegendMount(c, step = 0, silhouette = false) {
  const ink = '#111822', shade = '#3b3149';
  const pixel = (x, y, width, height, color) => {
    c.fillStyle = silhouette ? ink : color;
    c.fillRect(x, y, width, height);
  };
  for (const [x, stride, far] of [[-16, -step, true], [12, step, true], [-12, step, false], [15, -step, false]]) {
    pixel(x, -17, 5, 8, far ? shade : legendMount.metal);
    pixel(x + stride, -10, 4, 8, far ? shade : '#776076');
    pixel(x + stride * 2, -3 + (far && stride ? -1 : 0), 6, 3, ink);
  }
  pixel(-25, -21, 8, 4, '#bca98e');
  pixel(-27, -17 + step, 8, 5, '#d4c4a8');
  pixel(-20, -24, 37, 13, ink);
  pixel(-17, -25, 31, 12, legendMount.metal);
  pixel(-12, -25, 21, 8, '#897083');
  pixel(-8, -26, 15, 5, '#552f4e');
  pixel(-7, -26, 14, 2, legendMount.color);
  pixel(4, -22, 3, 10, '#be915f');
  pixel(9, -29, 10, 17, '#68546e');
  pixel(9, -34, 5, 14, '#c6b8a8');
  pixel(8, -26, 4, 7, '#d4c4a8');
  pixel(11, -34, 8, 13, ink);
  pixel(13, -36, 6, 13, '#91778d');
  pixel(12, -40, 3, 5, '#776076');
  pixel(17, -40, 3, 6, '#776076');
  pixel(18, -33, 6, 9, '#a48793');
  pixel(22, -29, 6, 6, '#d6b9a8');
  pixel(23, -24, 5, 2, ink);
  pixel(19, -32, 2, 2, '#f9d48c');
  pixel(21, -29, 2, 7, legendMount.color);
}

export function legendIcon(canvas, legend, owned) {
  const c = canvas.getContext('2d');
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.save();
  if (legend.slot === mountSlot) {
    const scale = Math.min(canvas.width / 61, canvas.height / 46);
    c.translate(canvas.width / 2, canvas.height - 8);
    c.scale(scale, scale);
    drawLegendMount(c, 0, !owned);
  } else if (legend.slot === 0) {
    const scale = Math.max(1, Math.floor(canvas.width / 24));
    c.translate(canvas.width / 2, canvas.height / 2 + scale * 17);
    c.scale(scale, scale);
    drawLegendArmor(c, legend, !owned);
  } else {
    const scale = Math.max(1, Math.floor(canvas.width / 44));
    c.translate(canvas.width / 2, canvas.height * .82);
    c.scale(scale, scale);
    c.rotate(.6);
    drawLegendWeapon(c, legend, !owned);
  }
  c.restore();
}
