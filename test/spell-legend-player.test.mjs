import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSpellPlan } from '../spell-plans.js';
import { duration } from '../spell-fx.js';
import { armorChargePlan } from '../spell-armor.js';
import { legends, legendArmors, legendMount, mountedSetSpell } from '../legends.js';
import { drumSpells } from '../drum-spells.js';
import { equipment, monsters, realms } from '../catalog.js';

// Exercise the real scene and dialog player, including their exit/clock contract.
async function verifyPlayer(legend, plan, armor) {
  const keys = ['document', 'requestAnimationFrame', 'cancelAnimationFrame', 'matchMedia', 'Image'];
  const descriptors = keys.map(key => Object.getOwnPropertyDescriptor(globalThis, key));
  let imagesDrawn = 0;
  const paintedColors = new Set();
  function context(trackColors) {
    let depth = 0;
    return new Proxy({}, {
      get(target, key) {
        if (key in target) return target[key];
        if (key === 'save') return () => { depth++; };
        if (key === 'restore') return () => { assert.ok(depth > 0, 'balanced canvas stack'); depth--; };
        if (key === 'createLinearGradient' || key === 'createRadialGradient') return (...args) => {
          assert.ok(args.every(Number.isFinite));
          if (key === 'createRadialGradient') assert.ok(args[2] >= 0 && args[5] >= 0);
          return { addColorStop: n => assert.ok(n >= 0 && n <= 1) };
        };
        return (...args) => {
          if (key === 'drawImage') imagesDrawn++;
          if (trackColors && key === 'fillRect') paintedColors.add(target.fillStyle);
          for (const arg of args) if (typeof arg === 'number') assert.ok(Number.isFinite(arg), key);
          if (key === 'arc' || key === 'ellipse') assert.ok(args[2] >= 0);
        };
      },
      set(target, key, value) { target[key] = value; return true; }
    });
  }
  const canvas = (width = 480, height = 208, trackColors = false) => {
    const c = context(trackColors); return { width, height, getContext: () => c };
  };
  let rafId = 0, queue = new Map(), reduced = false, frameRequested;
  globalThis.document = { hidden: false, querySelector: () => canvas(), createElement: () => canvas() };
  globalThis.requestAnimationFrame = fn => {
    queue.set(++rafId, fn);
    frameRequested?.();
    return rafId;
  };
  globalThis.cancelAnimationFrame = id => queue.delete(id);
  globalThis.matchMedia = () => ({ get matches() { return reduced; } });
  globalThis.Image = class { width = 240; height = 200; async decode() {} };
  try {
    const { spellCinematic } = await import('../spell-cinematic.js');
    const style = { spell: legend.spell, color: legend.color };
    const { country } = legend;
    const head = equipment.find(item => item.slot === 1 && item.country === country);
    const scene = { country, area: { land: 3, element: realms[country].sub[0] }, gear: [armor?.id ?? -1, head.id, legend.id], armor,
      foe: monsters.find(m => m.country === country && m.base === 3) };
    const captions = [], handlers = {};
    const nodes = { canvas: canvas(960, 480, plan.mounted), '#spellProgress': { style: {} }, '#skipSpell': {}, '#spellTitle': {}, '#spellCaster': {},
      '#spellShot': {
        get textContent() { return captions.at(-1); },
        set textContent(value) { captions.push(value); }
      } };
    const dialog = { open: false, style: { setProperty() {} }, querySelector: s => nodes[s],
      addEventListener: (name, fn) => { handlers[name] = fn; },
      showModal() { this.open = true; }, close() { this.open = false; handlers.close?.(); } };
    const player = spellCinematic(dialog);
    let now = performance.now();
    function tick(ms = 20) {
      now += ms;
      const pending = [...queue.values()]; queue.clear(); pending.forEach(fn => fn(now));
    }
    for (const fewer of [false, true]) for (const foe of [scene.foe, null]) {
      reduced = fewer; captions.length = 0;
      paintedColors.clear();
      let settled = 0;
      const firstFrame = new Promise(resolve => { frameRequested = resolve; });
      const result = player.play(style, { ...scene, foe }, '示範主角').then(value => { settled++; return value; });
      await Promise.race([firstFrame, result]);
      assert.ok(queue.size, 'playback scheduled its first frame');
      frameRequested = null;
      captions.length = 0;
      // Actual time is capped to 100 ms/frame, so drive enough frames for the full duration.
      for (let i = 0; i < 40; i++) tick();
      document.hidden = true;
      const progress = nodes['#spellProgress'].style.transform;
      const paintedImages = imagesDrawn;
      for (let i = 0; i < 30; i++) tick();
      assert.equal(nodes['#spellProgress'].style.transform, progress, 'hidden tab pauses');
      assert.equal(imagesDrawn, paintedImages, 'hidden tab does not paint the scene');
      document.hidden = false;
      const still = reduced && plan.stillAt !== undefined;
      const totalDuration = (still ? 1200 : plan.duration ?? duration) + (armor ? armorChargePlan.duration : 0);
      for (let i = 0; queue.size && i < totalDuration / 20 + 2; i++) tick();
      assert.equal(queue.size, 0, 'cinematic ends by its scheduled duration');
      assert.equal(await result, true);
      assert.equal(dialog.open, false);
      const expected = still ? [legend.spell.name] : plan.shots.map(shot => shot[1]);
      if (armor) expected.unshift(armor.name + '・裝甲集氣', armor.name + '・裝甲爆發');
      assert.deepEqual(captions, expected, 'each shot publishes its caption once');
      if (plan.mounted) {
        assert.ok(paintedColors.has(legendMount.metal), 'the warhorse is drawn');
        assert.ok(paintedColors.has(head.color), 'the hero wears the supplied headgear');
        assert.equal(paintedColors.has('#fff1bc'), Boolean(foe), 'the supplied foe markings are drawn');
      }
      assert.equal(queue.size, 0);
      nodes['#skipSpell'].onclick(); handlers.close(); player.cancel();
      assert.equal(settled, 1, 'completed playback resolves once');
    }
    for (const exit of ['skip', 'escape', 'cancel', 'close']) {
      const result = player.play(style, scene, '示範主角'); tick();
      if (exit === 'skip') nodes['#skipSpell'].onclick();
      if (exit === 'escape') { let prevented = false; handlers.cancel({ preventDefault() { prevented = true; } }); assert.ok(prevented); }
      if (exit === 'cancel') player.cancel();
      if (exit === 'close') dialog.close();
      assert.equal(await result, exit === 'skip' || exit === 'escape', exit);
      assert.equal(queue.size, 0);
    }
    const replaced = player.play(style, scene, '舊預覽');
    const replacement = player.play(style, scene, '新預覽');
    assert.equal(await replaced, false);
    nodes['#skipSpell'].onclick(); assert.equal(await replacement, true);
    if (plan.art) {
      // Leaving during image decode must never start a late animation or close its successor.
      let release, started;
      const decoding = new Promise(resolve => { started = resolve; });
      globalThis.Image = class { decode() {
        started();
        return new Promise(resolve => { release = resolve; });
      } };
      const loading = player.play(style, scene, '載入中');
      await decoding;
      player.cancel();
      assert.equal(await loading, false);
      const next = player.play(style, scene, '新預覽');
      release();
      await Promise.resolve();
      assert.equal(queue.size, 0);
      assert.equal(dialog.open, true);
      nodes['#skipSpell'].onclick(); assert.equal(await next, true);
      // Unavailable art follows the same recoverable failure path as a missing plan.
      globalThis.Image = class { decode() { return Promise.reject(Error('decode failed')); } };
      await assert.rejects(player.play(style, scene, '載入失敗'), /decode failed/);
      assert.equal(dialog.open, false);
    }
  } finally {
    keys.forEach((key, i) => descriptors[i] ? Object.defineProperty(globalThis, key, descriptors[i]) : delete globalThis[key]);
  }
}

for (const legend of legends) {
  const plan = await loadSpellPlan(legend.spell.id);
  test(legend.spell.name + ' player: full scene, preview, reduced motion, hidden pause and all exits',
    () => verifyPlayer(legend, plan));
}

for (const armor of legendArmors) {
  const weapon = legends[armor.country];
  const spell = armor.country === 0 ? drumSpells[0] : weapon.spell;
  const plan = await loadSpellPlan(spell.id);
  test(armor.name + ' player: armor charge and burst precede ' + spell.name,
    () => verifyPlayer({ ...weapon, spell, id: spell === weapon.spell ? weapon.id : -1 }, plan, armor));
}

test('mounted set player renders the duel and completes the reduced-motion still', async () => {
  const { country } = legendMount;
  const plan = await loadSpellPlan(mountedSetSpell.id);
  await verifyPlayer({ ...legends[country], spell: mountedSetSpell, color: mountedSetSpell.color }, plan, legendArmors[country]);
});
