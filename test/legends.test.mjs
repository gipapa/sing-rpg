import test from 'node:test';
import assert from 'node:assert/strict';
import { legends, legendArmors, legendEquipment, legendMount, hasMountedSet, mountedSetSpell, LEGEND_BASE, LEGEND_DROP_RATE, rollLegend, rollLegendArmor, rollLegendMount, equipLegend, unequipLegend, equippedLegend, battleStyle, isLegendId } from '../legends.js';
import { newGame, equipment, monsters, realms, finalRealm, mountSlot } from '../catalog.js';
import { advance, castSpell, newTrip } from '../adventure.js';
import { forestPlan } from '../spell-forest.js';
import { hasCinematic } from '../spell-plans.js';

const expected = [
  ['銀角王劍', '森冠裁決', '鹿角騎士'], ['白潮三叉戟', '滄海王令', '潮汐女王'],
  ['赤爐重鎚', '熔心天墜', '熔爐巨像'], ['霜冠長弓', '永冬穿星', '霜冠白鹿'],
  ['天帆翼槍', '蒼穹破陣', '天帆翼獅'], ['琥珀王刃', '砂皇獅吼', '琥珀獅王'],
  ['伏雷戰鼓', '九霄雷奏', '鳴雷天將'], ['蝕月龍鐮', '終夜月蝕', '蝕月之龍']
];

test('eight legendary weapons map to their sovereigns and skills with 10 damage', () => {
  assert.equal(legends.length, 8);
  legends.forEach((legend, i) => {
    assert.deepEqual([legend.name, legend.spell.name, legend.boss], expected[i]);
    assert.equal(legend.country, i);
    assert.equal(realms[i].boss, legend.boss);
    assert.equal(legend.spell.damage, 10);
    assert.equal(legend.id, LEGEND_BASE + i);
  });
  assert.equal(LEGEND_DROP_RATE, 0.2);
});

test('legendary weapons stay out of the regular equipment collection', () => {
  assert.ok(equipment.length < LEGEND_BASE);
  for (const legend of legends) assert.ok(!equipment.some((item) => item.name === legend.name));
  assert.equal(equipment.length, 1152);
});

test('sovereign drop rolls at 20%', () => {
  const game = newGame();
  assert.equal(rollLegend(game, 2, () => .19), 2);
  assert.equal(rollLegend(game, 2, () => .2), null);
  assert.equal(rollLegend(game, 2, () => .05), 2);
  assert.deepEqual(game.legends, { 2: 2 });
});

test('only sovereign victories can drop a legend, alongside the regular reward', () => {
  const original = Math.random;
  try {
    Math.random = () => 0;
    const game = newGame();
    game.story = null;
    const trip = game.runs[0] = newTrip(0);
    const boss = monsters.find((m) => m.country === 0 && m.base === 5);
    Object.assign(trip, { step: 11, stage: 'battle', foe: boss.id, hp: 5, maxHp: 24 });
    assert.equal(castSpell(game, legends[0].spell), 'chapter');
    assert.equal(trip.legend, 0);
    assert.equal(trip.legendArmor, legendArmors[0].index);
    assert.equal(game.lastLegendArmor, trip.legendArmor);
    assert.equal(game.legends[trip.legendArmor], 1);
    assert.equal(game.legends[0], 1);
    assert.equal(game.total, 1);
    const minion = monsters.find((m) => m.country === 0 && m.base === 0);
    const next = game.runs[0] = newTrip(0);
    game.story = null;
    Object.assign(next, { step: 0, stage: 'battle', foe: minion.id, hp: 3, maxHp: 7 });
    castSpell(game, legends[0].spell);
    assert.equal(next.legend, null);
    assert.equal(next.legendArmor, null);
    assert.equal(game.lastLegendArmor, null);
    assert.equal(game.legends[trip.legendArmor], 1);
    assert.equal(game.legends[0], 1);
  } finally {
    Math.random = original;
  }
});

test('each realm has one collectible armor with its own drop and a stable equipment ID', () => {
  const game = newGame();
  assert.equal(legendEquipment.length, 17);
  assert.equal(legendArmors.length, realms.length);
  for (const [country, armor] of legendArmors.entries()) {
    assert.equal(armor.slot, 0);
    assert.equal(armor.country, country);
    assert.equal(armor.boss, realms[country].boss);
    assert.equal(armor.id, LEGEND_BASE + legends.length + country);
    assert.ok(isLegendId(armor.id));
    assert.equal(equipment[armor.id], undefined);
    assert.equal(rollLegend(game, country, () => .2), null);
    assert.equal(rollLegendArmor(game, country, () => .2), null);
    assert.equal(rollLegendArmor(game, country, () => .19), armor.index);
    assert.equal(game.legends[armor.index], 1);
    assert.equal(game.legends[country], undefined);
  }
});

test('the final boss can drop all three pieces independently and records the horse on first clear', () => {
  const original = Math.random;
  const game = newGame();
  game.story = null;
  game.country = finalRealm;
  const trip = game.runs[finalRealm] = newTrip(finalRealm);
  Object.assign(trip, { step: 11, stage: 'battle', hp: 4 });
  try {
    const rolls = [0, .11, .19, .12];
    Math.random = () => rolls.shift();
    assert.equal(castSpell(game, legends[0].spell), 'chapter');
    assert.equal(rolls.length, 0);
    assert.equal(trip.legend, legends[finalRealm].index);
    assert.equal(trip.legendArmor, legendArmors[finalRealm].index);
    assert.equal(trip.legendMount, legendMount.index);
    assert.equal(game.lastLegendMount, legendMount.index);
    assert.equal(game.legends[legendMount.index], 1);
    assert.equal(rollLegendMount(game, finalRealm, () => .2), null);
    assert.equal(rollLegendMount(game, 0, () => 0), null);
  } finally {
    Math.random = original;
  }
});

test('a horse equips in legacy saves and the ultimate requires all three exact set pieces', () => {
  const game = newGame();
  game.loadouts[0] = [-1, -1, -1];
  const armor = legendArmors[finalRealm];
  [legends[finalRealm], armor, legendMount, legendArmors[0]].forEach(item => { game.legends[item.index] = 1; });
  equipLegend(game, armor.index);
  equipLegend(game, legends[finalRealm].index);
  assert.equal(battleStyle(game).spell.name, '終夜月蝕');
  equipLegend(game, legendMount.index);
  assert.equal(game.loadouts[0][1], -1);
  assert.equal(equippedLegend(game, mountSlot), legendMount);
  assert.ok(hasMountedSet(game));
  assert.equal(battleStyle(game).spell, mountedSetSpell);
  assert.ok(hasCinematic(mountedSetSpell));
  equipLegend(game, legendArmors[0].index);
  assert.equal(hasMountedSet(game), false);
  assert.equal(battleStyle(game).spell.name, '終夜月蝕');
  unequipLegend(game, mountSlot);
  assert.equal(equippedLegend(game, mountSlot), null);
  assert.equal(equippedLegend(game, 0), legendArmors[0]);
});

test('the mounted attack interval is 25% shorter in automatic and microphone modes', () => {
  for (const mounted of [true, false]) {
    const game = newGame();
    game.story = null;
    if (mounted) {
      game.legends[legendMount.index] = 1;
      equipLegend(game, legendMount.index);
    }
    const trip = game.runs[0] = newTrip(0);
    Object.assign(trip, { foe: 0, stage: 'battle', hp: 20, maxHp: 20 });
    assert.equal(advance(game, .74, true), undefined);
    assert.equal(advance(game, .01, true), mounted ? 'hit' : undefined);
    assert.equal(advance(game, 0, true, 2), 'hit');
    assert.equal(trip.soundCooldown, mounted ? 1.5 : 2);
    assert.equal(advance(game, 1.5, true, 2), mounted ? 'hit' : undefined);
  }
});

test('armor equips in the outfit slot alongside a legendary weapon and restores the previous outfit', () => {
  const game = newGame();
  const [first, second] = legendArmors;
  game.owned[40] = 1;
  game.loadouts[0][0] = 40;
  const original = battleStyle(game).spell;
  assert.equal(equipLegend(game, first.index), false);
  game.legends = { 0: 1, [first.index]: 1, [second.index]: 1 };
  assert.ok(equipLegend(game, first.index));
  assert.equal(equippedLegend(game, 0), first);
  assert.equal(battleStyle(game).spell, original);
  assert.ok(equipLegend(game, 0));
  assert.ok(equipLegend(game, second.index));
  assert.equal(equippedLegend(game, 0), second);
  assert.equal(battleStyle(game).spell, legends[0].spell);
  unequipLegend(game, 0);
  assert.equal(game.loadouts[0][0], 40);
  assert.equal(equippedLegend(game, 0), null);
  assert.equal(equippedLegend(game), legends[0]);
});

test('a legendary skill deals exactly 10 in one settlement', () => {
  for (const legend of legends) {
    const game = newGame();
    game.story = null;
    const trip = game.runs[0] = newTrip(0);
    const boss = monsters.find((m) => m.country === 0 && m.base === 5);
    Object.assign(trip, { step: 11, stage: 'battle', foe: boss.id, hp: 24, maxHp: 24 });
    assert.equal(castSpell(game, legend.spell), 'hit');
    assert.equal(trip.hp, 14);
  }
});

test('equipping swaps the charge skill; switching changes it; unequipping restores the setting', () => {
  const game = newGame();
  game.drumSpell = 'rings';
  game.owned[40] = 1;
  game.loadouts[0][2] = 40;
  assert.equal(battleStyle(game).spell.id, 'rings');
  assert.equal(equipLegend(game, 0), false, 'cannot equip an unowned legend');
  game.legends = { 0: 1, 5: 1 };
  assert.ok(equipLegend(game, 0));
  assert.equal(equippedLegend(game), legends[0]);
  assert.equal(battleStyle(game).spell.name, '森冠裁決');
  assert.ok(isLegendId(game.loadouts[0][2]));
  equipLegend(game, 5);
  assert.equal(battleStyle(game).spell.name, '砂皇獅吼');
  unequipLegend(game);
  assert.equal(game.loadouts[0][2], 40);
  assert.equal(battleStyle(game).spell.id, 'rings');
  assert.equal(game.drumSpell, 'rings');
});

test('all eight legendary skills are available in the cinematic catalogue', () => {
  for (const legend of legends) assert.equal(hasCinematic(legend.spell), true, legend.name);
  assert.ok(forestPlan.shots.length >= 10);
  assert.ok(forestPlan.duration > 12000);
});
