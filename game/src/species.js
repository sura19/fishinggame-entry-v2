// species.js — the eight estuary fish: where they live, when the tide wakes them,
// what bait they want, how they fight, and how each one is drawn as itself.
// Tides: 0 low, 1 rising, 2 high, 3 falling. Spots: flat, roots, channel, oyster.
export const SPECIES = [
  { id: 'mudskipper', name: 'Mudskipper', kg: [0.1, 0.4], coinsPerKg: 90, weight: 26,
    spots: ['flat'], tides: [0, 1], baits: ['prawn', 'crab'],
    fight: { strength: 0.25, surge: 1.6, rest: 2.6, leaps: 0 },
    body: '#8a7a4e', belly: '#d8c9a0', fin: '#5d5133', blurb: 'Walks the mud on its fins. Barely a fight.' },
  { id: 'archer', name: 'Archerfish', kg: [0.3, 0.9], coinsPerKg: 110, weight: 22,
    spots: ['roots', 'flat'], tides: [1, 2], baits: ['prawn'],
    fight: { strength: 0.4, surge: 1.4, rest: 2.2, leaps: 1 },
    body: '#c9cfc4', belly: '#f2f0e2', fin: '#7d8474', blurb: 'Spits jets of water to knock insects down.' },
  { id: 'puffer', name: 'Estuary Puffer', kg: [0.5, 1.6], coinsPerKg: 70, weight: 18,
    spots: ['oyster', 'flat'], tides: [0, 2, 3], baits: ['crab'],
    fight: { strength: 0.45, surge: 2.2, rest: 1.8, leaps: 0 },
    body: '#b7a86a', belly: '#efe6c4', fin: '#8a7c46', blurb: 'Inflates like a spiky balloon when hooked.' },
  { id: 'threadfin', name: 'Threadfin', kg: [1.2, 3.8], coinsPerKg: 95, weight: 16,
    spots: ['flat', 'channel'], tides: [1, 3], baits: ['spoon', 'prawn'],
    fight: { strength: 0.65, surge: 1.8, rest: 2.0, leaps: 1 },
    body: '#a9b6b8', belly: '#e8eeee', fin: '#e0a83c', blurb: 'Whisker-threads taste the mud ahead of it.' },
  { id: 'jack', name: 'Mangrove Jack', kg: [1.5, 4.5], coinsPerKg: 120, weight: 15,
    spots: ['roots', 'channel'], tides: [1, 2], baits: ['crab', 'mullet'],
    fight: { strength: 0.9, surge: 1.5, rest: 1.6, leaps: 1 },
    body: '#c33d2a', belly: '#e8836a', fin: '#8e2415', blurb: 'Red bruiser that dives for the roots.' },
  { id: 'queenfish', name: 'Queenfish', kg: [2.0, 6.0], coinsPerKg: 105, weight: 11,
    spots: ['channel'], tides: [2, 3], baits: ['spoon'],
    fight: { strength: 0.95, surge: 2.4, rest: 1.4, leaps: 2 },
    body: '#7fa8b8', belly: '#e6f2f4', fin: '#3d6a7a', blurb: 'Long silver sprinter, leaps again and again.' },
  { id: 'barra', name: 'Barramundi', kg: [3.0, 9.5], coinsPerKg: 130, weight: 9,
    spots: ['channel', 'roots'], tides: [1, 3], baits: ['mullet', 'spoon'],
    fight: { strength: 1.15, surge: 1.9, rest: 1.7, leaps: 2 },
    body: '#9fb4ac', belly: '#eef3ec', fin: '#5d7a6e', blurb: 'The estuary prize. Head-shakes and jumps.' },
  { id: 'trevally', name: 'Golden Trevally', kg: [4.0, 11.0], coinsPerKg: 210, weight: 3,
    spots: ['oyster', 'channel'], tides: [2], baits: ['spoon', 'mullet'],
    fight: { strength: 1.35, surge: 2.6, rest: 1.3, leaps: 2 },
    body: '#e8b93c', belly: '#f7e3a0', fin: '#b8860f', blurb: 'Gold bars over deep water. The day-maker.' },
];
export const speciesById = (id) => SPECIES.find((s) => s.id === id);

// Draw one fish centred at (x, y), `len` px nose-to-tail, facing left unless flip.
// `t` animates the tail beat; `open` opens the mouth (hooked / gasping).
export function drawFish(ctx, sp, x, y, len, t = 0, flip = false, open = 0) {
  const beat = Math.sin(t * 9) * len * 0.045;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  const L = len, H = len * (sp.id === 'puffer' ? 0.72 : sp.id === 'queenfish' ? 0.24 : 0.36);
  const tailX = L * 0.42;
  // tail fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(tailX, 0);
  ctx.lineTo(L * 0.58, -H * 0.62 + beat);
  ctx.lineTo(L * 0.52, beat * 0.6);
  ctx.lineTo(L * 0.58, H * 0.62 + beat);
  ctx.closePath(); ctx.fill();
  // body
  ctx.fillStyle = sp.body;
  ctx.beginPath();
  if (sp.id === 'puffer') {
    ctx.ellipse(0, 0, L * 0.4, H * 0.52, 0, 0, Math.PI * 2);
  } else if (sp.id === 'mudskipper') {
    ctx.moveTo(-L * 0.5, H * 0.18);
    ctx.quadraticCurveTo(-L * 0.46, -H * 0.55, -L * 0.1, -H * 0.42);
    ctx.quadraticCurveTo(L * 0.3, -H * 0.3, tailX, beat * 0.5);
    ctx.quadraticCurveTo(L * 0.2, H * 0.42, -L * 0.2, H * 0.4);
    ctx.quadraticCurveTo(-L * 0.48, H * 0.38, -L * 0.5, H * 0.18);
  } else {
    ctx.moveTo(-L * 0.5, 0);
    ctx.quadraticCurveTo(-L * 0.34, -H * 0.58, L * 0.05, -H * 0.5);
    ctx.quadraticCurveTo(L * 0.32, -H * 0.34, tailX, beat * 0.5);
    ctx.quadraticCurveTo(L * 0.3, H * 0.4, -L * 0.05, H * 0.5);
    ctx.quadraticCurveTo(-L * 0.38, H * 0.5, -L * 0.5, 0);
  }
  ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = sp.belly;
  ctx.beginPath(); ctx.ellipse(-L * 0.05, H * 0.52, L * 0.46, H * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // species marks
  if (sp.id === 'archer') { // bold black bands
    ctx.fillStyle = '#2c2c26';
    for (const bx of [-0.18, 0.02, 0.22]) {
      ctx.beginPath();
      ctx.moveTo(L * bx, -H * 0.48); ctx.lineTo(L * (bx + 0.09), -H * 0.44);
      ctx.lineTo(L * (bx + 0.05), H * 0.34); ctx.lineTo(L * (bx - 0.04), H * 0.3);
      ctx.closePath(); ctx.fill();
    }
  }
  if (sp.id === 'trevally') { // gold-over-black bars
    ctx.fillStyle = 'rgba(60,44,8,0.75)';
    for (const bx of [-0.22, -0.04, 0.14, 0.3]) ctx.fillRect(L * bx, -H * 0.46, L * 0.055, H * 0.86);
  }
  if (sp.id === 'puffer') { // spikes + spots
    ctx.strokeStyle = sp.fin; ctx.lineWidth = Math.max(1.5, L * 0.012);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const sx = Math.cos(a) * L * 0.38, sy = Math.sin(a) * H * 0.5;
      ctx.beginPath(); ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(a) * L * 0.07, sy + Math.sin(a) * L * 0.07); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(90,76,40,0.8)';
    for (const [sx, sy] of [[-0.15, -0.15], [0.05, 0.1], [0.18, -0.2], [-0.02, -0.28]])
      { ctx.beginPath(); ctx.arc(L * sx, H * sy, L * 0.03, 0, Math.PI * 2); ctx.fill(); }
  }
  if (sp.id === 'threadfin') { // long tasting threads under the chin
    ctx.strokeStyle = '#e0a83c'; ctx.lineWidth = Math.max(1.5, L * 0.014);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-L * 0.3, H * 0.3);
      ctx.quadraticCurveTo(-L * 0.05, H * (0.55 + i * 0.16), L * (0.22 + i * 0.05), H * (0.5 + i * 0.18));
      ctx.stroke();
    }
  }
  if (sp.id === 'barra') { // big scales: arcs along the flank
    ctx.strokeStyle = 'rgba(70,95,84,0.55)'; ctx.lineWidth = Math.max(1.2, L * 0.01);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
      ctx.beginPath();
      ctx.arc(L * (-0.24 + c * 0.13), H * (-0.22 + r * 0.24), L * 0.055, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  }
  if (sp.id === 'jack') { // pale flank spots
    ctx.fillStyle = 'rgba(255,214,190,0.75)';
    for (const [sx, sy] of [[-0.1, -0.1], [0.08, 0.05], [0.24, -0.12], [0.0, -0.28]])
      { ctx.beginPath(); ctx.arc(L * sx, H * sy, L * 0.028, 0, Math.PI * 2); ctx.fill(); }
  }
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.05, -H * 0.46);
  ctx.quadraticCurveTo(L * 0.14, -H * 0.85, L * 0.3, -H * 0.4);
  ctx.quadraticCurveTo(L * 0.12, -H * 0.34, -L * 0.05, -H * 0.46);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-L * 0.2, H * 0.14);
  ctx.quadraticCurveTo(-L * 0.02, H * 0.52, L * 0.06, H * 0.2);
  ctx.quadraticCurveTo(-L * 0.08, H * 0.05, -L * 0.2, H * 0.14);
  ctx.fill();
  if (sp.id === 'mudskipper') { // stalk eyes + walking fins
    ctx.strokeStyle = sp.fin; ctx.lineWidth = Math.max(2, L * 0.03);
    ctx.beginPath(); ctx.moveTo(-L * 0.28, H * 0.3); ctx.lineTo(-L * 0.34, H * 0.72); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-L * 0.05, H * 0.36); ctx.lineTo(-L * 0.02, H * 0.72); ctx.stroke();
    for (const ex of [-0.4, -0.3]) {
      ctx.fillStyle = sp.body;
      ctx.beginPath(); ctx.arc(L * ex, -H * 0.52, L * 0.07, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1c1c14';
      ctx.beginPath(); ctx.arc(L * ex - L * 0.02, -H * 0.56, L * 0.032, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // gill curve + eye + mouth
    ctx.strokeStyle = 'rgba(20,30,28,0.35)'; ctx.lineWidth = Math.max(1.5, L * 0.012);
    ctx.beginPath(); ctx.arc(-L * 0.22, 0, H * 0.42, -1.1, 1.1); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-L * 0.36, -H * 0.14, L * 0.045, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14201e';
    ctx.beginPath(); ctx.arc(-L * 0.375, -H * 0.14, L * 0.026, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#14201e'; ctx.lineWidth = Math.max(1.5, L * 0.014);
    ctx.beginPath();
    if (open > 0.1) { ctx.ellipse(-L * 0.47, H * 0.08, L * 0.035, H * 0.16 * open, 0, 0, Math.PI * 2); }
    else { ctx.moveTo(-L * 0.5, H * 0.06); ctx.quadraticCurveTo(-L * 0.42, H * 0.14, -L * 0.34, H * 0.1); }
    ctx.stroke();
  }
  ctx.restore();
}
