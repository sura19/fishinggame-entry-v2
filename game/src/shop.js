// shop.js — baits and gear. Every upgrade changes the cast, the fight, or the bite:
// rod = cast distance, line = tension headroom, reel = how fast distance closes.
export const BAITS = [
  { id: 'prawn', name: 'Prawn', price: 0, note: 'Honest all-rounder. Archerfish love it.' },
  { id: 'crab', name: 'Crab Chunk', price: 60, note: 'Jack & puffer cannot leave it alone.' },
  { id: 'spoon', name: 'Silver Spoon', price: 140, note: 'Flashing lure. Queenfish, threadfin, trevally.' },
  { id: 'mullet', name: 'Live Mullet', price: 260, note: 'Big-fish bait. Barra and jack strike hard.' },
];
export const baitById = (id) => BAITS.find((b) => b.id === id);

export const GEAR = [
  { id: 'rod', name: 'Rod', levels: ['Bamboo Pole', 'Mangrove Rod', 'Carbon Cast', 'Estuary Pro'],
    prices: [0, 120, 300, 650], note: 'Each level casts farther — big fish hold far out.' },
  { id: 'line', name: 'Line', levels: ['Cotton Cord', 'Braided 10lb', 'Braided 20lb', 'Tournament 30lb'],
    prices: [0, 100, 260, 560], note: 'Stronger line = more tension before it snaps.' },
  { id: 'reel', name: 'Reel', levels: ['Hand Line', 'Spinning Reel', 'Fast Retrieve', 'Saltwater Winch'],
    prices: [0, 110, 280, 600], note: 'Faster reel closes distance quicker per hold.' },
];
export const gearById = (id) => GEAR.find((g) => g.id === id);

// Derived stats from owned levels (0..3 each).
export function stats(owned) {
  return {
    castMax: 0.62 + owned.rod * 0.13,        // fraction of the water reachable
    tensionCap: 78 + owned.line * 11,        // snap point on the 0..110 meter
    reelRate: 9 + owned.reel * 3.2,          // distance closed per second held
    tensionGain: 26 - owned.line * 2.5,      // tension per second held while calm
  };
}
