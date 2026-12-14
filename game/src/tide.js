// tide.js — the estuary clock: four tide phases that raise and drop the water,
// open and close the spots, and wake different fish. One full cycle is one day.
import { SPECIES } from './species.js';

export const PHASE_SECONDS = 42; // each tide phase; a day is four phases
export const TIDES = [
  { name: 'LOW TIDE', short: 'LOW', level: 0.08, note: 'Mudflats bare — mudskippers walk, puffers grub.' },
  { name: 'RISING TIDE', short: 'RISING', level: 0.55, note: 'Water floods the roots — jacks and barra move in.' },
  { name: 'HIGH TIDE', short: 'HIGH', level: 1.0, note: 'Deep everywhere — queenfish and golden trevally.' },
  { name: 'FALLING TIDE', short: 'FALLING', level: 0.5, note: 'Bait drains off the flats — barra ambush the channel.' },
];

export const SPOTS = [
  { id: 'flat', name: 'Sandbar Flat', key: '1', open: [0, 1, 3], unlock: 0,
    note: 'Shallow sand & mud. Mudskipper, threadfin.' },
  { id: 'roots', name: 'Mangrove Roots', key: '2', open: [1, 2], unlock: 0,
    note: 'Flooded root maze. Jack, archerfish. Snaggy!' },
  { id: 'channel', name: 'Deep Channel', key: '3', open: [0, 1, 2, 3], unlock: 0,
    note: 'The main run. Barra, queenfish, threadfin.' },
  { id: 'oyster', name: 'Oyster Rack', key: '4', open: [2, 3], unlock: 150,
    note: 'Old racks, deep holes. Golden trevally at high tide.' },
];
export const spotById = (id) => SPOTS.find((s) => s.id === id);
export const spotOpen = (spot, tideIdx) => spot.open.includes(tideIdx);

// Smooth water level 0..1 across the phase (eases toward the next phase's level).
export function waterLevel(tideIdx, phaseT) {
  const a = TIDES[tideIdx].level;
  const b = TIDES[(tideIdx + 1) % 4].level;
  const k = Math.min(1, phaseT / PHASE_SECONDS);
  const e = k * k * (3 - 2 * k);
  return a + (b - a) * e;
}

// What might bite here, now, on this bait, at this cast distance (0 near .. 1 far).
// Returns weighted species list; an empty list means a long, quiet wait.
export function biteTable(spotId, tideIdx, baitId, dist01) {
  const out = [];
  for (const sp of SPECIES) {
    if (!sp.spots.includes(spotId)) continue;
    let w = sp.weight;
    if (sp.tides.includes(tideIdx)) w *= 2.6; else w *= 0.35;
    if (sp.baits.includes(baitId)) w *= 2.2; else w *= 0.45;
    // big fish hold far out; small fish hug the bank
    const size01 = Math.min(1, sp.kg[1] / 11);
    w *= 0.55 + 0.9 * (1 - Math.abs(dist01 - size01));
    out.push({ sp, w });
  }
  return out;
}
export function rollBite(rng, table) {
  const total = table.reduce((a, e) => a + e.w, 0);
  if (!total) return null;
  let r = rng.next() * total;
  for (const e of table) { r -= e.w; if (r <= 0) return e.sp; }
  return table[table.length - 1].sp;
}
// Seconds until a bite: a good spot/tide/bait match bites fast, a poor one crawls.
export function biteWait(rng, table) {
  const total = table.reduce((a, e) => a + e.w, 0);
  const quality = Math.min(1, total / 90);
  return rng.range(2.2, 5.5) + (1 - quality) * rng.range(4, 9);
}
