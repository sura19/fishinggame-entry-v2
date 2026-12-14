// fight.js — the catch you read, not mash. The fish runs a surge/rest rhythm you
// can see and hear: hold to reel while it rests, ease off while it surges or the
// tension meter climbs into the red and the line snaps. Big fish leap.
export function startFight(rng, sp, kg, dist01) {
  const f = sp.fight;
  return {
    sp, kg,
    dist: 34 + dist01 * 58,          // metres of line out, 0 = at the boat
    tension: 18,
    phase: 'rest', phaseT: rng.range(0.8, 1.6),
    surgeLen: f.surge, restLen: f.rest,
    strength: f.strength * (0.75 + kg / Math.max(1, sp.kg[1]) * 0.55),
    leapsLeft: f.leaps, leapT: 0, leapDur: 0.85,
    nextLeap: rng.range(2.5, 5),
    snapRisk: 0, done: null, // 'landed' | 'snapped' | 'escaped'
    flash: 0,
  };
}

// Advance the fight. `holding` = player reeling. Returns events: 'surge','rest',
// 'leap','landed','snapped','escaped' for sound and splashes.
export function stepFight(rng, ft, holding, st, dt) {
  const events = [];
  if (ft.done) return events;
  ft.flash = Math.max(0, ft.flash - dt * 2);
  ft.phaseT -= dt;
  if (ft.phaseT <= 0) {
    if (ft.phase === 'rest') {
      ft.phase = 'surge';
      ft.phaseT = ft.surgeLen * rng.range(0.8, 1.25);
      ft.flash = 1; events.push('surge');
    } else {
      ft.phase = 'rest';
      ft.phaseT = ft.restLen * rng.range(0.8, 1.3);
      events.push('rest');
    }
  }
  const surging = ft.phase === 'surge';
  if (holding) {
    const gain = surging ? st.tensionGain * (1.7 + ft.strength) : st.tensionGain * (0.55 + ft.strength * 0.35);
    ft.tension += gain * dt;
    ft.dist -= st.reelRate * (surging ? 0.35 : 1) * dt;
  } else {
    ft.tension -= 34 * dt;
    if (surging) ft.dist += 5.5 * ft.strength * dt; // it takes line back
  }
  ft.tension = Math.max(0, Math.min(112, ft.tension));
  ft.dist = Math.max(0, Math.min(105, ft.dist));
  if (ft.tension >= st.tensionCap) {
    ft.snapRisk += dt;
    if (ft.snapRisk > 0.45) { ft.done = 'snapped'; events.push('snapped'); }
  } else ft.snapRisk = Math.max(0, ft.snapRisk - dt * 2);
  if (ft.dist >= 104) { ft.done = 'escaped'; events.push('escaped'); }
  if (ft.dist <= 0.5) { ft.done = 'landed'; events.push('landed'); }
  // leaps: only while there is line out and the fish is strong enough
  if (ft.leapT > 0) ft.leapT -= dt;
  else if (ft.leapsLeft > 0 && ft.dist > 18) {
    ft.nextLeap -= dt;
    if (ft.nextLeap <= 0) {
      ft.leapT = ft.leapDur; ft.leapsLeft -= 1;
      ft.nextLeap = rng.range(3.5, 6.5);
      events.push('leap');
    }
  }
  return events;
}
export const leapK = (ft) => (ft.leapT > 0 ? 1 - ft.leapT / ft.leapDur : -1);
