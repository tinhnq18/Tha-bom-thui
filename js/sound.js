// Âm thanh do máy tự tạo, không dùng file thu sẵn.
let ctx = null, fart = null, drizzle = null, muted = false;

export function wake() {                       // trình duyệt chỉ cho phát tiếng sau lần chạm đầu tiên
  if (muted) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    if (fart) return;
    const tone = ctx.createOscillator(), wobble = ctx.createOscillator(), depth = ctx.createGain(), soft = ctx.createBiquadFilter(), gain = ctx.createGain();
    tone.type = 'sawtooth'; tone.frequency.value = 85;
    wobble.type = 'square'; wobble.frequency.value = 17; depth.gain.value = 26;
    soft.type = 'lowpass'; soft.frequency.value = 520; gain.gain.value = 0;
    wobble.connect(depth).connect(tone.frequency);
    tone.connect(soft).connect(gain).connect(ctx.destination);
    tone.start(); wobble.start();
    fart = { tone, gain };
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const loop = ctx.createBufferSource(), band = ctx.createBiquadFilter();
    drizzle = ctx.createGain();
    loop.buffer = buffer; loop.loop = true; band.type = 'bandpass'; band.frequency.value = 1500; band.Q.value = 0.4; drizzle.gain.value = 0;
    loop.connect(band).connect(drizzle).connect(ctx.destination);
    loop.start();
  } catch { ctx = null; }
}
export const setMuted = on => { muted = on; if (on && ctx) { fart?.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.01); drizzle?.gain.setTargetAtTime(0, ctx.currentTime, 0.01); } else wake(); };

function note(from, to, at, len, type, loud) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), n = ctx.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(from, n); o.frequency.exponentialRampToValueAtTime(to, n + len);
  g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(loud, n + 0.015); g.gain.exponentialRampToValueAtTime(0.001, n + len);
  o.connect(g).connect(ctx.destination);
  o.start(n); o.stop(n + len + 0.02);
}
function hiss(len, loud) {
  if (!ctx || muted) return;
  const b = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), a = b.getChannelData(0);
  for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * Math.min(1, i / 2000) * (1 - i / a.length) ** 0.6;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'highpass'; f.frequency.value = 2200; g.gain.value = loud; s.buffer = b;
  s.connect(f).connect(g).connect(ctx.destination);
  s.start();
}
export const play = {
  bus: () => hiss(2.4, 0.2),
  dog: () => [0, 0.34, 0.85, 1.2, 1.55, 1.85].forEach(a => note(430, 170, a, 0.17, 'sawtooth', 0.13)),
  phone: () => [0, 0.12, 0.24, 0.36, 1.1, 1.22, 1.34, 1.46].forEach((a, i) => note(i % 2 ? 1180 : 940, i % 2 ? 1175 : 935, a, 0.11, 'triangle', 0.13)),
  horn: () => [0, 0.55].forEach(a => { note(392, 388, a, 0.42, 'square', 0.07); note(494, 490, a, 0.42, 'square', 0.07); }),
  count: () => note(523, 520, 0, 0.16, 'triangle', 0.2),
  shutter: () => { note(1047, 1040, 0, 0.22, 'triangle', 0.18); hiss(0.1, 0.3); [0.1, 0.35, 0.6, 0.85, 1.1].forEach((a, i) => note(640 + i % 2 * 120, 480, a, 0.16, 'sawtooth', 0.05)); },
  sing: () => [0, 0.3, 0.6, 0.9, 1.2].forEach((a, i) => note([440, 523, 440, 392, 440][i], [438, 520, 438, 390, 438][i], a, 0.2, 'triangle', 0.12)),
  turn: () => note(300, 900, 0, 0.18, 'square', 0.07),
  thunder: () => { hiss(1.1, 0.25); note(90, 32, 0, 1.2, 'sawtooth', 0.32); },
  off: () => { note(700, 90, 0, 0.28, 'square', 0.09); [0.5, 0.7, 0.9].forEach(a => note(520, 360, a, 0.14, 'sawtooth', 0.04)); },
  on: () => note(180, 760, 0, 0.12, 'square', 0.06),
  caught: () => { note(520, 260, 0, 0.18, 'square', 0.09); note(390, 180, 0.17, 0.3, 'square', 0.09); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => note(f, f, i * 0.12, 0.24, 'triangle', 0.14)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => note(f, f * 0.96, i * 0.19, 0.28, 'triangle', 0.14)),
  bite: () => { hiss(0.13, 0.22); note(240, 120, 0, 0.09, 'triangle', 0.16); },
  rumble: () => [0, 0.2, 0.42].forEach((a, i) => note(95 + i * 14, 62, a, 0.24, 'sine', 0.35)),
  burst: () => { hiss(0.7, 0.35); note(150, 45, 0, 0.8, 'sawtooth', 0.3); }
};
export function rain(level) { if (drizzle) drizzle.gain.setTargetAtTime(muted ? 0 : level * 0.28, ctx.currentTime, 0.25); }
export function release(on, held, t) {
  if (!fart) return;
  fart.gain.gain.setTargetAtTime(on && !muted ? 0.05 + 0.16 * Math.min(1, held * 0.42) : 0, ctx.currentTime, 0.03);
  if (on) fart.tone.frequency.setTargetAtTime(105 - held * 12 + Math.sin(t * 9) * 8, ctx.currentTime, 0.05);
}
