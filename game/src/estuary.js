// estuary.js — the bright midday mangrove estuary: cyan sky, lime canopy, teal
// water that rises and falls with the tide, prop roots, a sandbar, oyster racks,
// the little flat-bottom boat and its angler. Flat shapes, bold colour, no assets.
export const VIEW = { W: 1280, H: 800, PANEL_X: 972 };
export const waterY = (level) => 592 - level * 122; // low tide 582, high tide 470
export const SPOT_X = { flat: 452, roots: 800, channel: 632, oyster: 918 };

function blob(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function canopy(ctx, x, y, s, tones, seedOff) {
  // overlapping leaf blobs in three greens, deterministic per tree
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + seedOff;
    const bx = x + Math.cos(a) * s * 0.55, by = y + Math.sin(a) * s * 0.3;
    blob(ctx, bx, by, s * (0.42 + ((i * 37) % 10) / 38), tones[i % tones.length]);
  }
  blob(ctx, x, y - s * 0.18, s * 0.55, tones[1]);
}
function roots(ctx, x, baseY, s, color) {
  // mangrove prop roots: arched stilts into the water
  ctx.strokeStyle = color; ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    ctx.lineWidth = Math.max(3, s * 0.09 - Math.abs(i));
    ctx.beginPath();
    ctx.moveTo(x, baseY - s * 0.9);
    ctx.quadraticCurveTo(x + i * s * 0.34, baseY - s * 0.35, x + i * s * 0.52, baseY + s * 0.32);
    ctx.stroke();
  }
  ctx.lineWidth = s * 0.16;
  ctx.beginPath(); ctx.moveTo(x, baseY - s * 0.85); ctx.lineTo(x, baseY - s * 1.5); ctx.stroke();
}

export function drawScene(ctx, g) {
  const { W, H, PANEL_X } = VIEW;
  const wy = waterY(g.level);
  // sky
  ctx.fillStyle = '#45bade'; ctx.fillRect(0, 0, PANEL_X, 190);
  ctx.fillStyle = '#74d2ea'; ctx.fillRect(0, 190, PANEL_X, 150);
  ctx.fillStyle = '#b5ecdf'; ctx.fillRect(0, 340, PANEL_X, H - 340);
  // sun + clouds + birds
  blob(ctx, 108, 92, 44, '#fff3b0'); blob(ctx, 108, 92, 34, '#ffe45e');
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [cx, cy, s] of [[300, 84, 1], [620, 58, 0.8], [848, 110, 1.15], [500, 140, 0.6]]) {
    const drift = ((g.t * 6 * s + cx) % (PANEL_X + 240)) - 120;
    for (const [ox, oy, r] of [[0, 0, 30], [34, 6, 22], [-36, 8, 20], [8, -14, 22]])
      blob(ctx, drift + ox * s, cy + oy * s, r * s, 'rgba(255,255,255,0.92)');
  }
  ctx.strokeStyle = '#14586b'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const bx = 180 + i * 150 + Math.sin(g.t * 0.4 + i) * 14, by = 150 + (i % 3) * 34 + Math.cos(g.t + i * 2) * 4;
    const flap = Math.sin(g.t * 6 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap); ctx.stroke();
  }
  // far mangrove treeline
  const farTones = ['#2e7d4f', '#3c995f', '#57b06a'];
  for (let i = 0; i < 11; i++) {
    const x = 20 + i * 92, s = 62 + ((i * 53) % 26);
    roots(ctx, x, 486, s * 0.62, '#4a3a28');
    canopy(ctx, x, 392 - ((i * 29) % 22), s, farTones, i * 1.3);
  }
  ctx.fillStyle = '#256b43'; ctx.fillRect(0, 452, PANEL_X, 26);
  // water body
  ctx.fillStyle = '#17ab9c'; ctx.fillRect(0, wy, PANEL_X, 64);
  ctx.fillStyle = '#0d9488'; ctx.fillRect(0, wy + 64, PANEL_X, 110);
  ctx.fillStyle = '#077068'; ctx.fillRect(0, wy + 174, PANEL_X, H - wy - 174);
  // sun glitter path
  ctx.fillStyle = 'rgba(255,244,170,0.35)';
  for (let i = 0; i < 15; i++) {
    const gy = wy + 14 + i * 15, gw = 24 + i * 4.2;
    const gx = 108 + Math.sin(g.t * 2.2 + i * 1.9) * (10 + i * 1.6);
    ctx.fillRect(gx - gw / 2, gy, gw, 3.5);
  }
  // ripple strokes
  ctx.strokeStyle = 'rgba(220,255,246,0.5)'; ctx.lineWidth = 2.5;
  for (let i = 0; i < 18; i++) {
    const rx = ((i * 173 + g.t * (14 + (i % 5) * 5)) % (PANEL_X + 80)) - 40;
    const ry = wy + 18 + ((i * 67) % Math.max(40, H - wy - 60));
    const rw = 22 + (i % 4) * 13;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.quadraticCurveTo(rx + rw / 2, ry - 3, rx + rw, ry); ctx.stroke();
  }
  // ambient fish shadows under the surface
  ctx.fillStyle = 'rgba(4,60,58,0.35)';
  for (let i = 0; i < 6; i++) {
    const fx = ((i * 211 + g.t * (18 + i * 4)) % (PANEL_X + 160)) - 80;
    const fy = wy + 66 + ((i * 83) % 150);
    ctx.beginPath(); ctx.ellipse(fx, fy, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(fx + 28, fy); ctx.lineTo(fx + 44, fy - 9); ctx.lineTo(fx + 44, fy + 9); ctx.fill();
  }
  // sandbar emerges as the tide drops (left foreground)
  if (g.level < 0.62) {
    const k = 1 - g.level / 0.62;
    ctx.fillStyle = '#f2dd9e';
    ctx.beginPath();
    ctx.ellipse(120, wy + 66 + (1 - k) * 30, 300, 52 + k * 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8cd82';
    ctx.beginPath(); ctx.ellipse(60, wy + 92 + (1 - k) * 30, 210, 36, 0, 0, Math.PI * 2); ctx.fill();
    // pneumatophore spikes + a red crab
    ctx.strokeStyle = '#7a6438'; ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      const px = 18 + i * 26, py = wy + 58 + ((i * 31) % 34) + (1 - k) * 26;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 2, py - 15); ctx.stroke();
    }
    drawCrab(ctx, 330, wy + 96 + (1 - k) * 24, g.t);
  }
  // oyster rack: posts and rails, right side
  ctx.strokeStyle = '#5d4630'; ctx.lineCap = 'round';
  for (const px of [866, 912, 958]) {
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(px, wy - 58); ctx.lineTo(px, wy + 84); ctx.stroke();
  }
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(852, wy - 44); ctx.lineTo(972, wy - 44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(852, wy - 8); ctx.lineTo(972, wy - 8); ctx.stroke();
  ctx.fillStyle = '#cfd4c8';
  for (let i = 0; i < 16; i++) blob(ctx, 860 + (i * 37) % 104, wy - 36 + ((i * 23) % 30), 6, i % 2 ? '#cfd4c8' : '#aeb6a4');
  // near mangrove frame, right bank
  roots(ctx, 940, wy + 6, 92, '#3d2f1f');
  canopy(ctx, 946, wy - 218, 96, ['#1f6b3e', '#2e8b4f', '#46a95e'], 2.1);
  roots(ctx, 34, wy + 2, 74, '#3d2f1f');
  canopy(ctx, 22, wy - 196, 82, ['#1f6b3e', '#2e8b4f', '#46a95e'], 4.4);
  // kingfisher on a branch
  const kx = 884, ky = wy - 148 + Math.sin(g.t * 2) * 2;
  ctx.strokeStyle = '#3d2f1f'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(958, wy - 128); ctx.quadraticCurveTo(916, wy - 140, kx - 16, ky + 16); ctx.stroke();
  blob(ctx, kx, ky, 13, '#1a8fb8');
  blob(ctx, kx - 9, ky - 9, 9, '#27b6d9');
  ctx.fillStyle = '#f28c28';
  ctx.beginPath(); ctx.ellipse(kx - 4, ky + 6, 9, 7, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.moveTo(kx - 17, ky - 10); ctx.lineTo(kx - 34, ky - 5); ctx.lineTo(kx - 16, ky - 4); ctx.fill();
  // channel marker buoy
  const bx = SPOT_X.channel + 86, by = wy + 26 + Math.sin(g.t * 1.8) * 3;
  ctx.fillStyle = '#e8452c';
  ctx.beginPath(); ctx.moveTo(bx - 13, by); ctx.lineTo(bx + 13, by); ctx.lineTo(bx + 7, by + 18); ctx.lineTo(bx - 7, by + 18); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(bx - 10, by + 5, 20, 5);
  ctx.fillStyle = '#e8452c'; ctx.fillRect(bx - 2.5, by - 20, 5, 20);
  blob(ctx, bx, by - 24, 6, '#ffd23c');
  return wy;
}

function drawCrab(ctx, x, y, t) {
  const scuttle = Math.sin(t * 1.4) * 16;
  ctx.save(); ctx.translate(x + scuttle, y);
  ctx.strokeStyle = '#c73e1d'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(s * 12, 2 + i * 3);
    ctx.lineTo(s * (24 + i * 3), 8 + i * 4); ctx.stroke();
  }
  ctx.fillStyle = '#e8542c';
  ctx.beginPath(); ctx.ellipse(0, 0, 17, 11, 0, 0, Math.PI * 2); ctx.fill();
  for (const s of [-1, 1]) {
    blob(ctx, s * 22, -12 + Math.sin(t * 5 + s) * 2.5, 8, '#e8542c');
    ctx.fillStyle = '#fff'; blob(ctx, s * 6, -11, 4, '#fff');
    ctx.fillStyle = '#222'; blob(ctx, s * 6, -11, 2, '#222');
  }
  ctx.restore();
}

// Boat + angler. `bend` 0..1 pulls the rod tip toward the fish. Returns rod tip.
export function drawBoatAngler(ctx, g, bend) {
  const wy = waterY(g.level);
  const bob = Math.sin(g.t * 1.6) * 3;
  const hullY = wy + 74 + bob;
  // hull
  ctx.fillStyle = '#f28c28';
  ctx.beginPath();
  ctx.moveTo(96, hullY - 34); ctx.lineTo(408, hullY - 34);
  ctx.lineTo(368, hullY + 16); ctx.lineTo(140, hullY + 16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d96f16'; ctx.fillRect(96, hullY - 34, 312, 10);
  ctx.fillStyle = '#fff7e8'; ctx.fillRect(120, hullY - 12, 264, 7);
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(150, hullY - 44, 90, 12); ctx.fillRect(300, hullY - 44, 80, 12);
  // esky + tackle box + spare rod
  ctx.fillStyle = '#eef4f2'; ctx.fillRect(322, hullY - 72, 52, 30);
  ctx.fillStyle = '#1a8fb8'; ctx.fillRect(322, hullY - 72, 52, 9);
  ctx.fillStyle = '#c73e1d'; ctx.fillRect(158, hullY - 66, 44, 24);
  ctx.fillStyle = '#8e2415'; ctx.fillRect(158, hullY - 66, 44, 7);
  // angler: legs, shirt, arms to the rod, hat
  const ax = 252, feetY = hullY - 42;
  ctx.strokeStyle = '#274b5c'; ctx.lineCap = 'round'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(ax, feetY - 52); ctx.lineTo(ax - 14, feetY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax, feetY - 52); ctx.lineTo(ax + 18, feetY); ctx.stroke();
  ctx.fillStyle = '#0e7a6d';
  ctx.beginPath();
  ctx.moveTo(ax - 17, feetY - 52); ctx.lineTo(ax - 13, feetY - 108);
  ctx.lineTo(ax + 16, feetY - 108); ctx.lineTo(ax + 19, feetY - 52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2b879'; blob(ctx, ax + 2, feetY - 126, 16, '#f2b879');
  ctx.fillStyle = '#f7d154'; // wide-brim hat
  ctx.beginPath(); ctx.ellipse(ax + 2, feetY - 136, 30, 8, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ax + 2, feetY - 142, 16, 10, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8542c'; ctx.fillRect(ax - 14, feetY - 140, 32, 5);
  // rod: butt in hands, tip bends toward the water with tension
  const butt = { x: ax + 26, y: feetY - 88 };
  const tip = { x: 492 - bend * 66, y: feetY - 238 + bend * 128 };
  const ctrl = { x: 400 - bend * 30, y: feetY - 252 + bend * 60 };
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(ax + 2, feetY - 96); ctx.lineTo(butt.x + 16, butt.y + 8); ctx.stroke();
  ctx.strokeStyle = '#3a3f44'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(butt.x, butt.y);
  ctx.quadraticCurveTo(ctrl.x, ctrl.y, tip.x, tip.y); ctx.stroke();
  blob(ctx, butt.x + 4, butt.y + 14, 11, '#c9d2d6'); // reel
  blob(ctx, butt.x + 4, butt.y + 14, 5, '#3a3f44');
  // arms
  ctx.strokeStyle = '#f2b879'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(ax + 10, feetY - 100); ctx.quadraticCurveTo(ax + 34, feetY - 96, butt.x + 8, butt.y + 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 8, feetY - 92); ctx.quadraticCurveTo(ax + 28, feetY - 78, butt.x + 2, butt.y + 14); ctx.stroke();
  // wake
  ctx.strokeStyle = 'rgba(230,255,248,0.65)'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(252, hullY + 22 + i * 9, 150 + i * 36 + Math.sin(g.t * 2 + i) * 8, 8 + i * 3, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
  return tip;
}

// Splash particles.
export function makeParticles() { return []; }
export function burst(parts, x, y, n, color = '#eafffa', power = 1) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.7;
    const v = (90 + Math.random() * 210) * power;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.55 + Math.random() * 0.4, r: 2 + Math.random() * 4.5, color });
  }
}
export function stepParticles(ctx, parts, dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life -= dt; p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.life <= 0) { parts.splice(i, 1); continue; }
    ctx.globalAlpha = Math.min(1, p.life * 2.2);
    blob(ctx, p.x, p.y, p.r, p.color);
  }
  ctx.globalAlpha = 1;
}
