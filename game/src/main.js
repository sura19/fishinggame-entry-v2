// main.js — TIDEWATCH: the day's state machine. Title → cast (hold, release) →
// wait for the bobber → strike the bite → read the surge/rest fight → weigh the
// catch into the log → spend it in the shop. The tide clock runs underneath it
// all, opening and shutting spots; four tides make a day, then the summary.
// ?shot=cover|title|shop|rare poses a reachable state for screenshots.
import { makeRng, seedFromUrl } from './rng.js';
import { SPECIES, speciesById, drawFish } from './species.js';
import { TIDES, SPOTS, spotById, spotOpen, waterLevel, biteTable, rollBite, biteWait, PHASE_SECONDS } from './tide.js';
import { BAITS, baitById, stats } from './shop.js';
import { makeLog } from './catchlog.js';
import { startFight, stepFight, leapK } from './fight.js';
import { VIEW, SPOT_X, waterY, drawScene, drawBoatAngler, makeParticles, burst, stepParticles } from './estuary.js';
import * as hud from './hud.js';
import { sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const rng = makeRng(seedFromUrl());
const params = new URLSearchParams(location.search);

const g = {
  t: 0, state: 'title', stateT: 0, shopOpen: false, frozen: false,
  tide: 1, phaseT: 8, level: 0.55, pendingSummary: false,
  spot: 'channel', bait: 'prawn', baitsOwned: ['prawn'],
  owned: { rod: 0, line: 0, reel: 0 }, unlocked: { oyster: false },
  log: makeLog(), buttons: [], particles: makeParticles(),
  power: 0, powerDir: 1, holding: false,
  bobber: null, pending: null, biteT: 0, waitT: 0, castDist: 0,
  fight: null, lastCatch: null, flash: null, clickT: 0,
};
g.stats = stats(g.owned);
window.TIDEWATCH = g; // lets a tester read the state; harmless in play

function setState(s) { g.state = s; g.stateT = 0; }
function flash(msg, sub = '', secs = 2.6) { g.flash = { msg, sub, until: g.t + secs }; }
function refreshStats() { g.stats = stats(g.owned); }

function prefill(catches, coins) {
  for (const [id, kg] of catches) g.log.add(speciesById(id), kg);
  if (coins != null) g.log.coins = coins;
}
// Screenshot poses: real states reached through the game's own log and fight.
function poseShot(name) {
  g.frozen = true; g.t = 12.34;
  if (name === 'title') {
    g.tide = 1; g.phaseT = 14; g.level = waterLevel(1, 14);
    prefill([['archer', 0.7], ['jack', 2.8], ['threadfin', 2.1]], 186);
    setState('title');
  } else if (name === 'cover') {
    g.tide = 1; g.phaseT = 18; g.level = waterLevel(1, 18);
    g.spot = 'channel'; g.bait = 'mullet'; g.baitsOwned = ['prawn', 'crab', 'spoon', 'mullet'];
    g.owned = { rod: 1, line: 1, reel: 1 }; refreshStats();
    prefill([['mudskipper', 0.3], ['archer', 0.8], ['threadfin', 3.1], ['jack', 3.9], ['puffer', 1.2], ['queenfish', 4.6]], 342);
    const barra = speciesById('barra');
    g.fight = startFight(rng, barra, 7.8, 0.72);
    g.fight.dist = 66; g.fight.tension = 66; g.fight.phase = 'surge'; g.fight.phaseT = 1.2;
    g.fight.leapT = g.fight.leapDur * 0.8; g.fight.leapsLeft = 1;
    burst(g.particles, 700, waterY(g.level) + 36, 34, '#eafffa', 1.2);
    for (const p of g.particles) { p.life = 0.8; p.x += (Math.random() - 0.5) * 150; p.y -= Math.random() * 46; }
    setState('fight');
  } else if (name === 'shop') {
    g.tide = 2; g.phaseT = 10; g.level = waterLevel(2, 10);
    g.spot = 'oyster'; g.unlocked.oyster = true;
    g.baitsOwned = ['prawn', 'crab', 'spoon']; g.bait = 'spoon';
    g.owned = { rod: 2, line: 1, reel: 1 }; refreshStats();
    prefill([['jack', 3.4], ['barra', 6.2], ['queenfish', 5.1], ['threadfin', 2.6], ['archer', 0.6]], 486);
    g.shopOpen = true; setState('idle');
  } else if (name === 'rare') {
    g.tide = 2; g.phaseT = 22; g.level = waterLevel(2, 22);
    g.spot = 'oyster'; g.unlocked.oyster = true; g.bait = 'spoon';
    g.baitsOwned = ['prawn', 'crab', 'spoon'];
    g.owned = { rod: 2, line: 2, reel: 1 }; refreshStats();
    prefill([['archer', 0.7], ['jack', 3.2], ['barra', 7.4], ['queenfish', 4.8]], null);
    const sp = speciesById('trevally');
    const e = g.log.add(sp, 9.6);
    g.lastCatch = { sp, kg: 9.6, coins: e.coins, isNew: true };
    setState('caught');
  }
}

// ---------- actions ----------
function chooseSpot(id) {
  const spot = spotById(id);
  if (spot.unlock > 0 && !g.unlocked[id]) {
    flash(`${spot.name} is locked`, `Unlock it in the shop for ${spot.unlock} coins (S)`);
    sfx.denied(); return;
  }
  g.spot = id;
  flash(spot.name, spotOpen(spot, g.tide) ? spot.note : `Tide shut right now — ${spot.note}`);
}
function cycleBait() {
  const owned = BAITS.filter((b) => g.baitsOwned.includes(b.id));
  const i = owned.findIndex((b) => b.id === g.bait);
  g.bait = owned[(i + 1) % owned.length].id;
  flash(`Bait: ${baitById(g.bait).name}`, baitById(g.bait).note);
}
function buy(action, data) {
  if (action === 'buyGear') {
    const gear = { rod: [0, 120, 300, 650], line: [0, 100, 260, 560], reel: [0, 110, 280, 600] }[data];
    const lvl = g.owned[data];
    if (lvl >= 3) return;
    if (!g.log.spend(gear[lvl + 1])) { sfx.denied(); flash('Not enough coins', 'Catch and sell more fish first'); return; }
    g.owned[data] += 1; refreshStats(); sfx.buy();
  } else if (action === 'buyBait') {
    const bait = baitById(data);
    if (g.baitsOwned.includes(data)) { g.bait = data; sfx.buy(); return; }
    if (!g.log.spend(bait.price)) { sfx.denied(); flash('Not enough coins', `${bait.name} costs ${bait.price} coins`); return; }
    g.baitsOwned.push(data); g.bait = data; sfx.buy();
  } else if (action === 'unlockOyster') {
    if (!g.log.spend(150)) { sfx.denied(); flash('Not enough coins', 'The Oyster Rack costs 150 coins'); return; }
    g.unlocked.oyster = true; sfx.buy();
    flash('Oyster Rack unlocked!', 'Press 4 at high or falling tide');
  }
}
function press() {
  if (g.shopOpen) return;
  if (g.state === 'title') { setState('idle'); flash('Rising tide — the roots are flooding', 'Hold to charge a cast, release to throw'); return; }
  if (g.state === 'caught' && g.stateT > 0.4) { g.lastCatch = null; afterCatch(); return; }
  if (g.state === 'summary' && g.stateT > 0.4) {
    g.log.newDay(); g.tide = 0; g.phaseT = 0; g.pendingSummary = false;
    setState('idle'); flash(`Day ${g.log.day} — low tide`, 'Mudflats bare. Gear and coins carry over.'); return;
  }
  if (g.state === 'idle') {
    const spot = spotById(g.spot);
    if (!spotOpen(spot, g.tide)) {
      flash(`${spot.name} is tide-shut`, `${TIDES[g.tide].name}: pick an OPEN spot (1–4)`);
      sfx.denied(); return;
    }
    g.power = 0; g.powerDir = 1; setState('charging');
  } else if (g.state === 'waiting') {
    setState('idle'); g.bobber = null; flash('Reeled in', 'Hold to cast again');
  } else if (g.state === 'bite') {
    hookFish();
  }
}
function release() {
  if (g.state === 'charging' && !g.shopOpen) castNow();
}
function castNow() {
  g.castDist = Math.min(g.power, 1) * g.stats.castMax;
  const tx = Math.max(430, Math.min(936, SPOT_X[g.spot] + (g.castDist - 0.42) * 300));
  const ty = waterY(g.level) + 30 + g.castDist * 86;
  g.bobber = { x: 492, y: waterY(g.level) - 190, sx: 492, sy: waterY(g.level) - 190, tx, ty, k: 0 };
  const table = biteTable(g.spot, g.tide, g.bait, g.castDist);
  g.pending = { sp: rollBite(rng, table), table };
  g.waitT = biteWait(rng, table);
  sfx.cast(); setState('casting');
}
function hookFish() {
  const sp = g.pending.sp || SPECIES[0];
  const kg = sp.kg[0] + Math.pow(rng.next(), 1.6) * (sp.kg[1] - sp.kg[0]);
  g.fight = startFight(rng, sp, kg, g.castDist);
  g.bobber = null;
  sfx.hook();
  burst(g.particles, fightFishPos().x, waterY(g.level) + 26, 30);
  flash(`Hooked: ${sp.name}!`, 'Hold to reel while it rests — ease off on the surge', 2.2);
  setState('fight');
}
function afterCatch() {
  if (g.pendingSummary) { setState('summary'); return; }
  setState('idle');
}
function landFish() {
  const ft = g.fight;
  const isNew = !g.log.collection[ft.sp.id];
  const e = g.log.add(ft.sp, ft.kg);
  g.lastCatch = { sp: ft.sp, kg: ft.kg, coins: e.coins, isNew };
  burst(g.particles, 420, waterY(g.level) + 30, 46, '#eafffa', 1.4);
  if (ft.sp.id === 'trevally' || ft.sp.id === 'barra') sfx.rare(); else sfx.caught();
  g.fight = null; setState('caught');
}

// ---------- update ----------
function update(dt) {
  g.t += dt; g.stateT += dt;
  const paused = g.shopOpen || g.state === 'title' || g.state === 'caught' || g.state === 'summary';
  if (!paused) {
    g.phaseT += dt;
    if (g.phaseT >= PHASE_SECONDS) {
      g.phaseT = 0;
      g.tide = (g.tide + 1) % 4;
      sfx.tide();
      if (g.tide === 0) g.pendingSummary = true;
      else flash(TIDES[g.tide].name, TIDES[g.tide].note, 3.2);
      if (!spotOpen(spotById(g.spot), g.tide) && g.state === 'idle')
        flash(`${TIDES[g.tide].name} — ${spotById(g.spot).name} just shut`, 'Pick an OPEN spot (1–4)', 3.2);
    }
  }
  g.level = waterLevel(g.tide, g.phaseT);
  if (g.pendingSummary && g.state === 'idle') { setState('summary'); return; }

  if (g.state === 'charging') {
    g.power += g.powerDir * dt * 1.05;
    if (g.power >= 1) { g.power = 1; g.powerDir = -1; }
    if (g.power <= 0) { g.power = 0; g.powerDir = 1; }
  } else if (g.state === 'casting') {
    const b = g.bobber; b.k += dt / 0.75;
    if (b.k >= 1) {
      b.x = b.tx; b.y = b.ty; sfx.plop();
      burst(g.particles, b.x, b.y, 14, '#eafffa', 0.6);
      setState('waiting');
    } else {
      b.x = b.sx + (b.tx - b.sx) * b.k;
      b.y = b.sy + (b.ty - b.sy) * b.k - Math.sin(b.k * Math.PI) * 150;
    }
  } else if (g.state === 'waiting') {
    g.waitT -= dt;
    if (g.waitT <= 0) {
      g.biteT = 0.95; sfx.bite();
      burst(g.particles, g.bobber.x, g.bobber.y, 18, '#ffffff', 0.8);
      setState('bite');
    }
  } else if (g.state === 'bite') {
    g.biteT -= dt;
    if (g.biteT <= 0) {
      g.bobber = null; sfx.splash();
      flash('It spat the hook!', 'Strike the moment the bobber dives');
      setState('idle');
    }
  } else if (g.state === 'fight') {
    const events = stepFight(rng, g.fight, g.holding, g.stats, dt);
    if (g.holding) { g.clickT -= dt; if (g.clickT <= 0) { sfx.click(); g.clickT = 0.09; } }
    for (const ev of events) {
      if (ev === 'leap') { sfx.leap(); burst(g.particles, fightFishPos().x, waterY(g.level) + 24, 34, '#eafffa', 1.3); }
      if (ev === 'surge') burst(g.particles, fightFishPos().x, waterY(g.level) + 24, 12, '#ffffff', 0.7);
      if (ev === 'landed') landFish();
      if (ev === 'snapped') {
        sfx.snap(); g.fight = null;
        flash('LINE SNAPPED!', 'Ease off during the surge — or buy stronger line (S)', 3.4);
        afterCatch();
      }
      if (ev === 'escaped') {
        sfx.splash(); g.fight = null;
        flash('It ran to the roots and shook free', 'Reel during rests to keep line short', 3.4);
        afterCatch();
      }
    }
  }
}
function fightFishPos() {
  const ft = g.fight, wy = waterY(g.level);
  const x = 438 + (ft.dist / 100) * 452;
  let y = wy + 44, rot = 0;
  const k = leapK(ft);
  if (k >= 0) { y -= Math.sin(k * Math.PI) * 158; rot = (k - 0.5) * 1.05; }
  return { x, y, rot, k };
}

// ---------- draw ----------
function drawLine(tip, tx, ty, tension01, surging) {
  const sag = (1 - tension01) * 74;
  ctx.strokeStyle = surging ? 'rgba(255,120,80,0.95)' : 'rgba(255,255,255,0.92)';
  ctx.lineWidth = surging ? 3 : 2.2;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + tx) / 2, Math.max(tip.y, ty) + sag - 30, tx, ty);
  ctx.stroke();
}
function drawBobber() {
  const b = g.bobber; if (!b) return;
  const wy = waterY(g.level);
  const bite = g.state === 'bite';
  const y = g.state === 'casting' ? b.y : b.ty + Math.sin(g.t * 3.2) * 3 + (bite ? 13 : 0);
  if (g.state !== 'casting') {
    ctx.strokeStyle = 'rgba(230,255,248,0.75)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 2; i++) {
      const r = 14 + ((g.t * 26 + i * 17) % 34);
      ctx.globalAlpha = 1 - r / 52;
      ctx.beginPath(); ctx.ellipse(b.x, b.ty + 6, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // fish shadow circling the bait
    ctx.fillStyle = 'rgba(4,60,58,0.45)';
    const a = g.t * (bite ? 5 : 1.6);
    ctx.beginPath();
    ctx.ellipse(b.x + Math.cos(a) * 44, b.ty + 30 + Math.sin(a) * 12, 34, 9, Math.sin(a) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e8452c';
  ctx.beginPath(); ctx.arc(b.x, y, 11, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath(); ctx.arc(b.x, y, 11, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = '#0b2e2a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(b.x, y, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd23c'; ctx.fillRect(b.x - 2, y - 22, 4, 12);
  if (bite) {
    const s = 54 + Math.sin(g.t * 16) * 7;
    hud.text(ctx, '!', b.x, y - 42, s, '#e8452c', 'center', 900);
    hud.text(ctx, 'STRIKE!', b.x, y - 92, 25, '#e8452c', 'center', 900);
  }
  return { x: b.x, y: y - 18 };
}
function draw() {
  g.buttons = [];
  drawScene(ctx, g);
  if (!g.shopOpen && g.state !== 'title' && g.state !== 'caught' && g.state !== 'summary') hud.drawSpotFlags(ctx, g);
  const bend = g.state === 'fight' && g.fight ? Math.min(1, g.fight.tension / 92)
    : g.state === 'charging' ? 0.12 + g.power * 0.25 : 0.08;
  let lineTarget = null, tension01 = 0.15, surging = false;
  if (g.state === 'fight' && g.fight) {
    const ft = g.fight, pos = fightFishPos();
    const len = Math.min(252, 96 + ft.kg * 17);
    ctx.save(); ctx.translate(pos.x, pos.y); ctx.rotate(pos.rot); ctx.translate(-pos.x, -pos.y);
    drawFish(ctx, ft.sp, pos.x, pos.y, len, g.t, false, 0.85);
    ctx.restore();
    if (pos.k >= 0) { // spray trailing the leap
      ctx.fillStyle = 'rgba(234,255,250,0.8)';
      for (let i = 0; i < 10; i++) {
        const px = pos.x + 30 + i * 13, py = pos.y + 26 + i * i * 1.6;
        ctx.beginPath(); ctx.arc(px, py, 3.4 - i * 0.22, 0, Math.PI * 2); ctx.fill();
      }
    }
    lineTarget = { x: pos.x - len * 0.48, y: pos.y };
    tension01 = Math.min(1, ft.tension / 100);
    surging = ft.phase === 'surge';
    hud.text(ctx, `${ft.sp.name} · ${ft.kg.toFixed(1)} kg`, pos.x, pos.y - len * 0.34 - 16, 20, '#fffaf0', 'center', 900);
  }
  const tip = drawBoatAngler(ctx, g, bend);
  if (g.bobber) lineTarget = drawBobber();
  if (lineTarget) drawLine(tip, lineTarget.x, lineTarget.y, tension01, surging);
  stepParticles(ctx, g.particles, g.frozen ? 0 : 1 / 60);
  if (!g.shopOpen && g.state !== 'title' && g.state !== 'caught' && g.state !== 'summary') hud.drawTitleBadge(ctx, g);
  hud.drawPanel(ctx, g);
  if (g.state === 'title') hud.drawTitle(ctx, g);
  else if (g.state === 'caught') hud.drawCatchCard(ctx, g);
  else if (g.state === 'summary') hud.drawSummary(ctx, g);
  else if (!g.shopOpen) {
    if (g.state === 'charging') hud.drawPowerMeter(ctx, g);
    else if (g.state === 'fight' && g.fight) hud.drawTensionMeter(ctx, g);
    else if (g.flash && g.t < g.flash.until) hud.drawPrompt(ctx, g, g.flash.msg, g.flash.sub);
    else if (g.state === 'idle') {
      const spot = spotById(g.spot);
      hud.drawPrompt(ctx, g,
        spotOpen(spot, g.tide) ? `Hold to cast at ${spot.name}` : `${spot.name} is tide-shut — pick an OPEN spot`,
        `${TIDES[g.tide].name} · bait ${baitById(g.bait).name} · ${spot.note}`);
    } else if (g.state === 'waiting') hud.drawPrompt(ctx, g, 'Watch the bobber…', 'Strike the instant it dives. Click to reel in.');
    else if (g.state === 'bite') hud.drawPrompt(ctx, g, 'STRIKE NOW!', '');
  }
  if (g.shopOpen) hud.drawShop(ctx, g);
}

// ---------- input ----------
function toGame(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * VIEW.W / r.width, y: (ev.clientY - r.top) * VIEW.H / r.height };
}
canvas.addEventListener('pointerdown', (ev) => {
  const p = toGame(ev);
  const btn = [...g.buttons].reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (btn) {
    if (btn.action === 'spot') chooseSpot(btn.data);
    else if (btn.action === 'bait') cycleBait();
    else if (btn.action === 'shop') g.shopOpen = !g.shopOpen;
    else buy(btn.action, btn.data);
    return;
  }
  if (g.shopOpen) return;
  g.holding = true; press();
});
window.addEventListener('pointerup', () => { if (g.holding) { g.holding = false; release(); } });
window.addEventListener('keydown', (ev) => {
  if (ev.repeat) return;
  const k = ev.key.toLowerCase();
  if (k === ' ' || k === 'enter') { ev.preventDefault(); if (!g.holding) { g.holding = true; press(); } }
  else if (k >= '1' && k <= '4') chooseSpot(SPOTS[Number(k) - 1].id);
  else if (k === 'b') cycleBait();
  else if (k === 's') g.shopOpen = !g.shopOpen;
  else if (k === 'm') flash(toggleMute() ? 'Sound off' : 'Sound on', '', 1.2);
});
window.addEventListener('keyup', (ev) => {
  if (ev.key === ' ' || ev.key === 'Enter') { g.holding = false; release(); }
});
function fit() {
  const s = Math.min(window.innerWidth / VIEW.W, window.innerHeight / VIEW.H);
  canvas.style.width = `${Math.floor(VIEW.W * s)}px`;
  canvas.style.height = `${Math.floor(VIEW.H * s)}px`;
}
window.addEventListener('resize', fit); fit();

const shot = params.get('shot');
if (shot) poseShot(shot);
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!g.frozen) update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
