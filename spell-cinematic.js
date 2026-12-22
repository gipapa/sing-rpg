import { spellScene } from './scene.js';
import { FOE, duration, span, eases, rand, warp, cameraAt } from './spell-fx.js';
import { loadSpellPlan } from './spell-plans.js';
import { armorChargePlan } from './spell-armor.js';

function makeVignette() {
  const layer = document.createElement('canvas');
  layer.width = 960;
  layer.height = 480;
  const c = layer.getContext('2d');
  const gradient = c.createRadialGradient(480, 240, 160, 480, 240, 560);
  gradient.addColorStop(0, '#00000000');
  gradient.addColorStop(1, '#000000c0');
  c.fillStyle = gradient;
  c.fillRect(0, 0, layer.width, layer.height);
  return layer;
}

// Screen-space finishing in a 960×480 frame: lines, flashes, vignette and the title card.
function drawOverlay(c, t, ctx, plan, whip, vignette) {
  const { color, reduced, spell } = ctx;
  if (!reduced) {
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = color; c.strokeStyle = color;
    if (whip > 0) for (let i = 0; i < 26; i++) {
      c.globalAlpha = whip * (.2 + rand(i, 20) * .4);
      c.fillRect((rand(i, 21) * 1400 - 200 + t * 3) % 1200 - 120, rand(i, 22) * 480, 140 + rand(i) * 200, 1 + (i % 3));
    }
    for (const [kind, from, to] of plan.lines) {
      if (t < from || t >= to) continue;
      const k = span(t, from, to), power = kind === 'zoom' ? k : Math.sin(k * Math.PI);
      if (kind === 'v') for (let i = 0; i < 30; i++) {
        c.globalAlpha = power * (.15 + rand(i, 23) * .35);
        c.fillRect(rand(i, 24) * 960, (rand(i, 25) * 600 + t * 2.2) % 600 - 120, 1 + i % 2, 60 + rand(i) * 120);
      } else if (kind === 'h') for (let i = 0; i < 30; i++) {
        c.globalAlpha = power * (.15 + rand(i, 28) * .3);
        c.fillRect((rand(i, 29) * 1300 + t * 2.4) % 1300 - 200, rand(i, 30) * 480, 80 + rand(i) * 160, 1 + i % 2);
      } else {
        // 'zoom' radial lines, 'spin' swirling arcs.
        c.lineWidth = 1.5;
        for (let i = 0; i < 40; i++) {
          const a = rand(i, 26) * Math.PI * 2 + (kind === 'spin' ? t / 400 : 0);
          const r0 = 160 + ((rand(i, 27) * 400 + t * .9) % 400);
          c.globalAlpha = power * .45;
          c.beginPath();
          if (kind === 'spin') c.ellipse(480, 240, r0, r0 * .6, 0, a, a + .35);
          else {
            c.moveTo(480 + Math.cos(a) * r0, 240 + Math.sin(a) * r0 * .6);
            c.lineTo(480 + Math.cos(a) * (r0 + 70), 240 + Math.sin(a) * (r0 + 70) * .6);
          }
          c.stroke();
        }
      }
    }
    c.globalCompositeOperation = 'source-over';
    for (const [at, length, alpha, tint] of plan.flashes) {
      if (t < at || t >= at + length) continue;
      c.globalAlpha = (1 - (t - at) / length) * alpha;
      c.fillStyle = tint === 'color' ? color : tint;
      c.fillRect(0, 0, 960, 480);
    }
  }
  c.globalAlpha = 1;
  c.drawImage(vignette, 0, 0);
  const end = plan.duration ?? duration, titleAt = plan.titleAt ?? 10000;
  if (t >= titleAt) {
    const k = span(t, titleAt, titleAt + 700), out = 1 - span(t, end - 400, end), scale = 1.12 - .12 * eases.out(k);
    c.save();
    c.translate(480, 236); c.scale(scale, scale);
    c.globalAlpha = k * out;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 72px Georgia, "Songti TC", serif';
    c.shadowColor = color; c.shadowBlur = 28;
    c.lineWidth = 6; c.strokeStyle = '#050a12'; c.strokeText(spell.name, 0, 0);
    c.fillStyle = '#fff6dc'; c.fillText(spell.name, 0, 0);
    c.shadowBlur = 0;
    c.fillStyle = color; c.fillRect(-180 * k, 50, 360 * k, 2);
    c.font = '18px Georgia, "Songti TC", serif';
    c.fillText(plan.subtitle, 0, 78);
    c.restore();
  }
}

export function spellCinematic(dialog) {
  const canvas = dialog.querySelector('canvas'), c = canvas.getContext('2d');
  const label = dialog.querySelector('#spellShot');
  const progress = dialog.querySelector('#spellProgress');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let playback = null, frame = 0, bars = 22;
  let vignette;
  function releaseStage(state) {
    state.stageController?.abort();
    if (state.drawStage) {
      state.drawStage = null;
      canvas.height = 480;
      canvas.classList.remove('cinema-3d');
    }
  }
  function finish(completed, error) {
    if (!playback) return;
    const state = playback;
    playback = null;
    cancelAnimationFrame(frame);
    releaseStage(state);
    if (dialog.open) dialog.close();
    if (error) state.reject(error);
    else state.resolve(completed);
  }
  dialog.querySelector('#skipSpell').onclick = () => finish(true);
  dialog.addEventListener('cancel', event => { event.preventDefault(); finish(true); });
  dialog.addEventListener('close', () => { if (!dialog.open) finish(false); });
  function paint(now) {
    if (!playback) return;
    const state = playback;
    // Hidden time does not skip the cinematic or settle damage in the background.
    const delta = now - state.last;
    state.last = now;
    if (document.hidden) {
      frame = requestAnimationFrame(paint);
      return;
    }
    state.elapsed += Math.max(0, Math.min(100, delta));
    const { armor } = state.scene;
    const spell = state.style.spell;
    const chargeTime = armor ? armorChargePlan.duration : 0;
    const charging = state.elapsed < chargeTime;
    const plan = charging ? armorChargePlan : state.plan;
    const still = state.still ??= reduced.matches && state.plan.stillAt !== undefined;
    const total = chargeTime + (still ? 1200 : state.plan.duration ?? duration);
    const holding = still && !charging;
    const t = holding ? plan.stillAt : Math.min(charging ? state.elapsed : state.elapsed - chargeTime, plan.duration ?? duration);
    const shot = plan.shots.findLast(([start]) => start <= t);
    let caption = shot[1];
    if (charging) caption = armor.name + '・' + caption;
    if (holding) caption = spell.name;
    if (label.textContent !== caption) label.textContent = caption;
    progress.style.transform = 'scaleX(' + Math.min(1, state.elapsed / total) + ')';
    if (!charging && state.drawStage) {
      try {
        if (canvas.height !== 540) {
          canvas.height = 540;
          canvas.classList.add('cinema-3d');
        }
        if (!holding || !state.held) state.drawStage(c, t);
        state.held = holding;
      } catch (error) {
        console.warn('3D 演出中斷，接續播放平面分鏡。', error);
        releaseStage(state);
      }
    }
    if (charging || !state.drawStage) drawScene(state, plan, t, holding, charging);
    if (state.elapsed >= total) finish(true);
    else frame = requestAnimationFrame(paint);
  }
  function drawScene(state, plan, t, holding, charging) {
    const { armor, foe } = state.scene;
    const spell = state.style.spell;
    const w = plan.warp ? plan.warp(t) : warp(t, plan.impact);
    const quiet = holding || reduced.matches;
    const pose = plan.pose?.(t, w, quiet);
    const { cam, whip } = cameraAt(plan, t, quiet && !holding);
    const ctx = {
      color: charging ? armor.color : state.style.color, reduced: quiet, spell, art: state.art, armor,
      foeY: FOE[1] - (foe?.base === 5 ? 5 : 3) * 5, pose
    };
    spellScene(canvas, { ...state.scene, time: w / 1000,
      camera: { x: cam[0], y: cam[1], zoom: cam[2], roll: cam[3] },
      attack: t >= plan.attack[0] && t < plan.attack[1],
      hit: t >= plan.impact && t < plan.impact + 1300 && Math.floor(t / 70) % 2 === 0,
      mounted: plan.mounted,
      heroPose: pose?.hero, foePose: pose?.foe,
      back: g => plan.back(g, t, w, ctx), front: g => plan.front(g, t, w, ctx) });
    c.save();
    c.scale(canvas.width / 960, canvas.height / 480);
    vignette ??= makeVignette();
    drawOverlay(c, t, ctx, plan, whip, vignette);
    c.restore();
    // Bars widen to cinemascope on close-ups and the impact.
    const wide = plan.close.some(([a, b]) => t >= a && t < b);
    bars += ((wide && !quiet ? 48 : 22) - bars) * .12;
    const bar = Math.round(bars * canvas.height / 480);
    c.fillStyle = '#050a12'; c.fillRect(0, 0, canvas.width, bar); c.fillRect(0, canvas.height - bar, canvas.width, bar);
  }
  return {
    play(style, scene, name) {
      finish(false);
      bars = 22;
      dialog.querySelector('#spellTitle').textContent = style.spell.name;
      dialog.querySelector('#spellCaster').textContent = name + '　對　' + (scene.foeName ?? scene.foe?.name ?? '星空');
      dialog.style.setProperty('--spell-color', style.color);
      return new Promise((resolve, reject) => {
        const state = { style, scene, resolve, reject, elapsed: 0 };
        playback = state;
        label.textContent = '正在載入分鏡…';
        progress.style.transform = 'scaleX(0)';
        c.clearRect(0, 0, canvas.width, canvas.height);
        dialog.showModal();
        loadSpellPlan(style.spell.id).then(async plan => {
          if (playback !== state) return;
          if (plan.createStage && globalThis.WebGL2RenderingContext) {
            const controller = new AbortController();
            state.stageController = controller;
            try {
              state.drawStage = await plan.createStage(scene, controller.signal);
            } catch (error) {
              controller.abort();
              console.warn('無法載入 3D 演出，使用平面分鏡。', error);
            }
            if (playback !== state) return;
          }
          if (plan.art) {
            const image = new Image();
            image.src = plan.art;
            await image.decode();
            if (playback !== state) return;
            state.art = image;
          }
          state.plan = plan;
          state.last = performance.now();
          frame = requestAnimationFrame(paint);
        }).catch(error => {
          if (playback !== state) return;
          finish(false, error);
        });
      });
    },
    cancel() { finish(false); }
  };
}
