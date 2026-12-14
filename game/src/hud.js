// hud.js — everything the judge reads: the tide clock, today's counted catch and
// what it was worth, the catch log, spot and bait pickers, tension and power
// meters, the title, the tackle shop, the catch card and the day summary.
// UI lives at the edges; the water stays clear in the middle.
import { VIEW, SPOT_X, waterY } from './estuary.js';
import { TIDES, SPOTS, spotOpen, PHASE_SECONDS } from './tide.js';
import { BAITS, GEAR, baitById } from './shop.js';
import { SPECIES, drawFish } from './species.js';

const INK = '#0b2e2a', PAPER = '#fffaf0', TEAL = '#0a4f47', ORANGE = '#f28c28';
export function text(ctx, s, x, y, size, color = INK, align = 'left', weight = 800) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}
function wrap(ctx, s, x, y, maxW, size, color, lh = size * 1.25, weight = 600) {
  ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) {
      text(ctx, line.trim(), x, yy, size, color, 'left', weight); yy += lh; line = '';
    }
    line += w + ' ';
  }
  if (line.trim()) text(ctx, line.trim(), x, yy, size, color, 'left', weight);
  return yy;
}
function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}
function coin(ctx, x, y, r) {
  ctx.fillStyle = '#ffd23c'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9930a'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'c', x, y + r * 0.42, r * 1.15, '#8a6408', 'center', 900);
}

// ---- right panel: tide clock, counted catch, log, spots, bait ----
export function drawPanel(ctx, g) {
  const x = VIEW.PANEL_X, w = VIEW.W - x;
  ctx.fillStyle = '#07332f'; ctx.fillRect(x, 0, w, VIEW.H);
  ctx.fillStyle = ORANGE; ctx.fillRect(x, 0, 5, VIEW.H);
  const px = x + 20, pw = w - 40;
  let y = 40;
  text(ctx, `DAY ${g.log.day} · TIDE CLOCK`, px, y, 15, '#7fd8c8'); y += 30;
  text(ctx, TIDES[g.tide].name, px, y, 27, PAPER); y += 14;
  // phase pips + progress
  const segW = (pw - 18) / 4;
  for (let i = 0; i < 4; i++) {
    const sx = px + i * (segW + 6);
    roundRect(ctx, sx, y, segW, 12, 6, i === g.tide ? ORANGE : 'rgba(255,250,240,0.22)');
    if (i === g.tide) roundRect(ctx, sx, y, segW * Math.min(1, g.phaseT / PHASE_SECONDS), 12, 6, '#ffd23c');
    text(ctx, TIDES[i].short, sx + segW / 2, y + 30, 11.5, i === g.tide ? '#ffd23c' : '#9fc9c0', 'center');
  }
  y += 48;
  y = wrap(ctx, TIDES[g.tide].note, px, y, pw, 14.5, '#cfe8e0', 19) + 8;
  // counted catch
  roundRect(ctx, px - 6, y, pw + 12, 92, 12, 'rgba(255,250,240,0.09)');
  text(ctx, "TODAY'S CATCH — COUNTED", px + 6, y + 26, 13.5, '#7fd8c8');
  text(ctx, `${g.log.totalFish} fish`, px + 6, y + 62, 31, PAPER);
  text(ctx, `${g.log.totalKg.toFixed(1)} kg`, px + pw - 4, y + 62, 31, '#ffd23c', 'right');
  coin(ctx, px + 16, y + 80, 10);
  text(ctx, `${g.log.coins} coins`, px + 34, y + 86, 16, PAPER);
  text(ctx, `worth ${g.log.totalCoins}c`, px + pw - 4, y + 86, 16, '#7fd8c8', 'right');
  y += 108;
  // log rows
  text(ctx, 'CATCH LOG', px, y, 13.5, '#7fd8c8'); y += 8;
  if (!g.log.entries.length) { text(ctx, 'Nothing yet — first cast!', px, y + 20, 15, '#9fc9c0', 'left', 600); y += 30; }
  for (const e of g.log.entries.slice(0, 5)) {
    y += 27;
    const sp = SPECIES.find((s) => s.id === e.id);
    ctx.fillStyle = sp.body; ctx.beginPath(); ctx.arc(px + 8, y - 6, 7, 0, Math.PI * 2); ctx.fill();
    text(ctx, e.name, px + 24, y, 16.5, PAPER);
    text(ctx, `${e.kg.toFixed(1)}kg  +${e.coins}c`, px + pw, y, 16.5, '#ffd23c', 'right');
  }
  y += 16;
  text(ctx, `SPECIES FOUND ${g.log.speciesSeen()}/8`, px, y, 13.5, '#7fd8c8'); y += 22;
  SPECIES.forEach((sp, i) => {
    const cx = px + 16 + i * 33;
    const got = g.log.collection[sp.id];
    ctx.globalAlpha = got ? 1 : 0.28;
    drawFish(ctx, sp, cx, y, 30, g.t + i);
    ctx.globalAlpha = 1;
    if (got) text(ctx, `×${got}`, cx, y + 24, 11, '#ffd23c', 'center');
  });
  y += 40;
  // spot picker
  text(ctx, 'FISHING SPOT  (keys 1–4)', px, y, 13.5, '#7fd8c8'); y += 10;
  for (const spot of SPOTS) {
    const open = spotOpen(spot, g.tide);
    const locked = spot.unlock > 0 && !g.unlocked[spot.id];
    const sel = g.spot === spot.id;
    const bh = 40;
    roundRect(ctx, px - 4, y, pw + 8, bh, 10, sel ? ORANGE : 'rgba(255,250,240,0.1)');
    text(ctx, `${spot.key}  ${spot.name}`, px + 8, y + 26, 16.5, sel ? INK : PAPER);
    const tag = locked ? `unlock ${spot.unlock}c` : open ? 'OPEN' : 'tide shut';
    text(ctx, tag, px + pw - 2, y + 26, 13.5, sel ? INK : open && !locked ? '#7fe8a8' : '#e8a07f', 'right');
    g.buttons.push({ x: px - 4, y, w: pw + 8, h: bh, action: 'spot', data: spot.id });
    y += bh + 7;
  }
  y += 2;
  // bait + shop
  roundRect(ctx, px - 4, y, pw * 0.58, 42, 10, 'rgba(255,250,240,0.1)');
  text(ctx, baitById(g.bait).name, px + 10, y + 27, 15, PAPER);
  text(ctx, 'B', px + pw * 0.58 - 12, y + 27, 13, '#7fd8c8', 'right');
  g.buttons.push({ x: px - 4, y, w: pw * 0.58, h: 42, action: 'bait' });
  roundRect(ctx, px + pw * 0.62, y, pw * 0.38 + 4, 42, 10, '#ffd23c');
  text(ctx, 'SHOP  S', px + pw * 0.81, y + 27, 16.5, INK, 'center', 900);
  g.buttons.push({ x: px + pw * 0.62, y, w: pw * 0.38 + 4, h: 42, action: 'shop' });
}

// ---- spot flags on the water ----
export function drawSpotFlags(ctx, g) {
  const wy = waterY(g.level);
  for (const spot of SPOTS) {
    const x = SPOT_X[spot.id], open = spotOpen(spot, g.tide);
    const locked = spot.unlock > 0 && !g.unlocked[spot.id];
    const sel = g.spot === spot.id;
    const fy = wy + 8 + Math.sin(g.t * 2 + x) * 2.5;
    ctx.strokeStyle = 'rgba(11,46,42,0.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, fy); ctx.lineTo(x, fy - 34); ctx.stroke();
    ctx.fillStyle = locked ? '#8a8a7a' : open ? (sel ? ORANGE : '#2e8b4f') : '#c73e1d';
    ctx.beginPath(); ctx.moveTo(x, fy - 34); ctx.lineTo(x + 30, fy - 26); ctx.lineTo(x, fy - 18); ctx.fill();
    if (sel) {
      ctx.strokeStyle = 'rgba(255,210,60,0.9)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(x + 6, fy + 4, 44 + Math.sin(g.t * 3) * 5, 10, 0, 0, Math.PI * 2); ctx.stroke();
    }
    text(ctx, spot.name, x + 4, fy + (spot.id === 'roots' ? 52 : 30), 13.5, 'rgba(255,250,240,0.95)', 'center', 800);
  }
}

// ---- bottom prompt + meters over the water ----
export function drawPrompt(ctx, g, msg, sub) {
  const w = Math.min(760, 70 + Math.max(msg.length, (sub || '').length) * 11.5);
  const x = (VIEW.PANEL_X - w) / 2, y = VIEW.H - 86;
  roundRect(ctx, x, y, w, sub ? 68 : 50, 16, 'rgba(7,51,47,0.88)');
  text(ctx, msg, VIEW.PANEL_X / 2, y + 34, 23, PAPER, 'center', 900);
  if (sub) text(ctx, sub, VIEW.PANEL_X / 2, y + 58, 15.5, '#a8ddd2', 'center', 600);
}
export function drawPowerMeter(ctx, g) {
  const x = 236, y = VIEW.H - 132, w = 500, h = 26;
  roundRect(ctx, x - 6, y - 30, w + 12, h + 42, 14, 'rgba(7,51,47,0.88)');
  text(ctx, 'CAST POWER — release to throw (far = bigger fish)', x + w / 2, y - 8, 15, PAPER, 'center');
  roundRect(ctx, x, y, w, h, 8, 'rgba(255,250,240,0.18)');
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#57b06a'); grad.addColorStop(0.65, '#ffd23c'); grad.addColorStop(1, '#e8542c');
  roundRect(ctx, x, y, Math.max(10, w * g.power), h, 8, grad);
  const maxX = x + w * g.stats.castMax;
  ctx.fillStyle = PAPER; ctx.fillRect(maxX - 2, y - 4, 4, h + 8);
  text(ctx, 'rod limit', maxX, y + h + 20, 12.5, '#a8ddd2', 'center');
}
export function drawTensionMeter(ctx, g) {
  const ft = g.fight, x = 186, y = VIEW.H - 140, w = 600, h = 30;
  roundRect(ctx, x - 8, y - 38, w + 16, h + 66, 14, 'rgba(7,51,47,0.9)');
  const surging = ft.phase === 'surge';
  text(ctx, surging ? '⚠ IT SURGES — EASE OFF!' : 'It rests — HOLD to reel!',
    x + w / 2, y - 12, 21, surging ? '#ff9d7a' : '#7fe8a8', 'center', 900);
  roundRect(ctx, x, y, w, h, 8, 'rgba(255,250,240,0.18)');
  const capX = x + w * (g.stats.tensionCap / 112);
  ctx.fillStyle = 'rgba(232,69,44,0.55)'; ctx.fillRect(capX, y, x + w - capX, h);
  const frac = Math.min(1, ft.tension / 112);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#57b06a'); grad.addColorStop(0.55, '#ffd23c'); grad.addColorStop(0.8, '#f28c28'); grad.addColorStop(1, '#e8452c');
  roundRect(ctx, x, y, Math.max(10, w * frac), h, 8, grad);
  text(ctx, 'LINE TENSION', x + 6, y + h + 20, 13, '#a8ddd2');
  text(ctx, 'snap zone', capX + (x + w - capX) / 2, y - 12, 12.5, '#ff9d7a', 'center');
  text(ctx, `${Math.round(ft.dist)} m of line out`, x + w, y + h + 20, 15, PAPER, 'right');
}
export function drawTitleBadge(ctx, g) {
  // small persistent title, top-left over the sky
  roundRect(ctx, 22, 20, 330, 74, 16, 'rgba(7,51,47,0.82)');
  text(ctx, 'TIDEWATCH', 42, 58, 36, PAPER, 'left', 900);
  text(ctx, 'mangrove estuary fishing', 43, 82, 16, '#7fd8c8', 'left', 700);
}

// ---- title screen ----
export function drawTitle(ctx, g) {
  ctx.fillStyle = 'rgba(4,40,38,0.42)'; ctx.fillRect(0, 0, VIEW.PANEL_X, VIEW.H);
  const cx = VIEW.PANEL_X / 2;
  text(ctx, 'TIDEWATCH', cx, 168, 92, PAPER, 'center', 900);
  text(ctx, 'MANGROVE ESTUARY FISHING', cx, 208, 27, '#ffd23c', 'center', 900);
  text(ctx, 'The tide runs the estuary. Fish the water it gives you.', cx, 242, 20, PAPER, 'center', 600);
  const cards = [
    ['1 · CAST', 'Hold, release, throw.\nFar = bigger fish.'],
    ['2 · BITE', 'Bobber dives, ! flashes —\nstrike fast!'],
    ['3 · READ THE FIGHT', 'Reel while it rests.\nEase off on the surge.'],
    ['4 · MIND THE TIDE', '4 tides open & shut spots,\nwake different species.'],
  ];
  cards.forEach(([h, b], i) => {
    const x = 56 + i * 222, y = 286;
    roundRect(ctx, x, y, 206, 128, 16, 'rgba(255,250,240,0.94)');
    text(ctx, h, x + 103, y + 38, 19, TEAL, 'center', 900);
    b.split('\n').forEach((ln, j) => text(ctx, ln, x + 103, y + 70 + j * 24, 15.5, INK, 'center', 600));
  });
  // species strip
  roundRect(ctx, 56, 448, 860, 118, 16, 'rgba(7,51,47,0.88)');
  text(ctx, '8 SPECIES · 4 SPOTS · 4 BAITS · 4 TIDES · GEAR THAT CHANGES THE CAST', cx, 482, 17, '#ffd23c', 'center', 900);
  SPECIES.forEach((sp, i) => {
    const x = 116 + i * 104;
    drawFish(ctx, sp, x, 522, 78, g.t + i * 0.7);
    text(ctx, sp.name.replace('Estuary ', '').replace('Mangrove ', ''), x, 558, 12.5, PAPER, 'center', 700);
  });
  const pulse = 0.75 + Math.sin(g.t * 4) * 0.25;
  ctx.globalAlpha = pulse;
  roundRect(ctx, cx - 240, 606, 480, 62, 31, ORANGE);
  text(ctx, 'CLICK OR PRESS SPACE TO FISH', cx, 646, 24, INK, 'center', 900);
  ctx.globalAlpha = 1;
  text(ctx, 'Keys: 1–4 spot · B bait · S shop · M mute · hold Space / mouse / touch', cx, 706, 16, PAPER, 'center', 600);
}

// ---- tackle shop ----
export function drawShop(ctx, g) {
  ctx.fillStyle = 'rgba(4,40,38,0.55)'; ctx.fillRect(0, 0, VIEW.PANEL_X, VIEW.H);
  const x = 66, y = 40, w = 840, h = 712;
  roundRect(ctx, x, y, w, h, 20, PAPER);
  text(ctx, 'TACKLE SHOP', x + 34, y + 56, 38, TEAL, 'left', 900);
  coin(ctx, x + w - 190, y + 42, 15);
  text(ctx, `${g.log.coins} coins`, x + w - 166, y + 52, 24, INK, 'left', 900);
  text(ctx, 'Gear changes the cast, the tension, the retrieve. Bait changes who bites.', x + 34, y + 86, 16.5, '#47635c', 'left', 600);
  let yy = y + 112;
  for (const gear of GEAR) {
    const lvl = g.owned[gear.id];
    roundRect(ctx, x + 28, yy, w - 56, 86, 14, '#e9f4ec');
    text(ctx, `${gear.name}: ${gear.levels[lvl]}`, x + 52, yy + 34, 21, INK, 'left', 900);
    for (let i = 0; i < 4; i++)
      roundRect(ctx, x + 52 + i * 34, yy + 46, 28, 12, 6, i <= lvl ? ORANGE : 'rgba(11,46,42,0.18)');
    text(ctx, gear.note, x + 208, yy + 58, 15, '#47635c', 'left', 600);
    if (lvl < 3) {
      const price = gear.prices[lvl + 1], afford = g.log.coins >= price;
      roundRect(ctx, x + w - 238, yy + 16, 182, 54, 12, afford ? '#ffd23c' : 'rgba(11,46,42,0.15)');
      text(ctx, `${gear.levels[lvl + 1]}`, x + w - 147, yy + 40, 15.5, afford ? INK : '#7a8a84', 'center', 900);
      text(ctx, `${price} coins`, x + w - 147, yy + 60, 15, afford ? INK : '#7a8a84', 'center', 700);
      g.buttons.push({ x: x + w - 238, y: yy + 16, w: 182, h: 54, action: 'buyGear', data: gear.id });
    } else text(ctx, 'MAX', x + w - 147, yy + 52, 20, TEAL, 'center', 900);
    yy += 94;
  }
  yy += 6;
  text(ctx, 'BAITS', x + 34, yy + 22, 20, TEAL, 'left', 900); yy += 34;
  BAITS.forEach((bait, i) => {
    const bx = x + 28 + (i % 2) * ((w - 56) / 2 + 6), by = yy + Math.floor(i / 2) * 92;
    const bw = (w - 68) / 2;
    const owned = g.baitsOwned.includes(bait.id), sel = g.bait === bait.id;
    roundRect(ctx, bx, by, bw, 82, 14, sel ? '#ffe9c4' : '#e9f4ec');
    if (sel) { ctx.strokeStyle = ORANGE; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(bx, by, bw, 82, 14); ctx.stroke(); }
    text(ctx, bait.name, bx + 20, by + 32, 19, INK, 'left', 900);
    text(ctx, owned ? (sel ? 'ON THE HOOK' : 'owned — click to use') : `${bait.price} coins`,
      bx + bw - 18, by + 32, 15, owned ? TEAL : '#b8860f', 'right', 900);
    wrap(ctx, bait.note, bx + 20, by + 58, bw - 36, 14.5, '#47635c', 18);
    g.buttons.push({ x: bx, y: by, w: bw, h: 82, action: 'buyBait', data: bait.id });
  });
  yy += 188;
  const oy = yy;
  const oysterLocked = !g.unlocked.oyster;
  roundRect(ctx, x + 28, oy, w - 56, 58, 14, oysterLocked ? '#fff3d6' : '#e9f4ec');
  text(ctx, oysterLocked ? 'Unlock the Oyster Rack spot — golden trevally water at high tide'
    : 'Oyster Rack spot unlocked — press 4 at high or falling tide', x + 52, oy + 37, 17.5, INK, 'left', 800);
  if (oysterLocked) {
    roundRect(ctx, x + w - 208, oy + 9, 152, 40, 10, g.log.coins >= 150 ? '#ffd23c' : 'rgba(11,46,42,0.15)');
    text(ctx, '150 coins', x + w - 132, oy + 36, 17, INK, 'center', 900);
    g.buttons.push({ x: x + w - 208, y: oy + 9, w: 152, h: 40, action: 'unlockOyster' });
  }
  text(ctx, 'Press S or click SHOP to close', x + w / 2, y + h - 22, 16, '#47635c', 'center', 700);
}

// ---- catch card ----
export function drawCatchCard(ctx, g) {
  const c = g.lastCatch; if (!c) return;
  const w = 560, h = 356, x = (VIEW.PANEL_X - w) / 2, y = 150;
  ctx.fillStyle = 'rgba(4,40,38,0.45)'; ctx.fillRect(0, 0, VIEW.PANEL_X, VIEW.H);
  roundRect(ctx, x, y, w, h, 22, PAPER);
  const rare = c.sp.id === 'trevally' || c.sp.id === 'barra';
  text(ctx, c.isNew ? '★ NEW SPECIES! ★' : rare ? '★ A FINE CATCH ★' : 'CAUGHT!', x + w / 2, y + 52, 26, rare || c.isNew ? '#b8860f' : TEAL, 'center', 900);
  drawFish(ctx, c.sp, x + w / 2, y + 132, Math.min(310, 140 + c.kg * 20), g.t, false, 0.7);
  text(ctx, c.sp.name, x + w / 2, y + 228, 40, INK, 'center', 900);
  text(ctx, `${c.kg.toFixed(2)} kg`, x + w / 2 - 120, y + 276, 30, TEAL, 'center', 900);
  coin(ctx, x + w / 2 + 44, y + 264, 14);
  text(ctx, `+${c.coins} coins`, x + w / 2 + 140, y + 276, 28, '#8a6408', 'center', 900);
  text(ctx, c.sp.blurb, x + w / 2, y + 312, 16.5, '#47635c', 'center', 600);
  text(ctx, 'Click / Space to keep fishing', x + w / 2, y + h - 18, 15, '#7a8a84', 'center', 600);
}

// ---- day summary ----
export function drawSummary(ctx, g) {
  const w = 620, h = 430, x = (VIEW.PANEL_X - w) / 2, y = 130;
  ctx.fillStyle = 'rgba(4,40,38,0.5)'; ctx.fillRect(0, 0, VIEW.PANEL_X, VIEW.H);
  roundRect(ctx, x, y, w, h, 22, PAPER);
  text(ctx, `DAY ${g.log.day} ON THE ESTUARY`, x + w / 2, y + 60, 34, TEAL, 'center', 900);
  text(ctx, 'Four tides fished. Here is what the day was worth:', x + w / 2, y + 96, 17, '#47635c', 'center', 600);
  const rows = [
    ['Fish counted', `${g.log.totalFish}`],
    ['Total weight', `${g.log.totalKg.toFixed(1)} kg`],
    ['Coins earned', `${g.log.totalCoins}c`],
    ['Species found', `${g.log.speciesSeen()} / 8`],
    ['Best fish', g.log.best ? `${g.log.best.name} · ${g.log.best.kg.toFixed(2)} kg` : '—'],
  ];
  rows.forEach(([k, v], i) => {
    const ry = y + 150 + i * 44;
    if (i % 2 === 0) roundRect(ctx, x + 50, ry - 30, w - 100, 40, 10, '#e9f4ec');
    text(ctx, k, x + 76, ry, 20, INK, 'left', 700);
    text(ctx, v, x + w - 76, ry, 22, TEAL, 'right', 900);
  });
  roundRect(ctx, x + w / 2 - 190, y + h - 74, 380, 52, 26, ORANGE);
  text(ctx, 'CLICK FOR THE NEXT DAY', x + w / 2, y + h - 40, 20, INK, 'center', 900);
}
