// audio.js — every sound synthesised with WebAudio: cast whoosh, bobber plop,
// bite ding, reel clicks, splash, catch lift, line snap. M mutes.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(dur, vol = 0.12, freq = 900, delay = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t0 = a.currentTime + delay;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = vol;
  src.connect(f).connect(g).connect(a.destination);
  src.start(t0);
}
export const sfx = {
  cast: () => noise(0.35, 0.1, 1400),
  plop: () => { tone(420, 0.14, 'sine', 0.14, 140); noise(0.12, 0.06, 700); },
  bite: () => { tone(1180, 0.12, 'triangle', 0.2); tone(1560, 0.16, 'triangle', 0.2, null, 0.1); },
  hook: () => { tone(300, 0.18, 'sawtooth', 0.08, 620); noise(0.2, 0.12, 800); },
  click: () => tone(2200, 0.03, 'square', 0.035),
  splash: () => noise(0.4, 0.16, 650),
  leap: () => noise(0.3, 0.13, 950),
  caught: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.16, null, i * 0.11)),
  rare: () => [659, 784, 988, 1318, 1568].forEach((f, i) => tone(f, 0.3, 'triangle', 0.17, null, i * 0.12)),
  snap: () => { tone(1400, 0.2, 'sawtooth', 0.14, 180); noise(0.25, 0.12, 2000); },
  buy: () => { tone(880, 0.1, 'triangle', 0.15); tone(1320, 0.16, 'triangle', 0.15, null, 0.08); },
  denied: () => tone(190, 0.2, 'square', 0.07, 150),
  tide: () => { tone(392, 0.35, 'sine', 0.12); tone(587, 0.45, 'sine', 0.12, null, 0.18); },
};
