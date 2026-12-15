// Synthesized sound: no audio files, everything is oscillators and noise.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, { type = 'sine', gain = 0.12, slide = 0, delay = 0 } = {}) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  unlock() { ensure(); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
  find(streak = 0) {
    const base = 660 + Math.min(streak, 8) * 40;
    tone(base, 0.16, { type: 'triangle', gain: 0.14 });
    tone(base * 1.5, 0.22, { type: 'sine', gain: 0.1, delay: 0.07 });
  },
  miss() { tone(180, 0.18, { type: 'square', gain: 0.05, slide: -70 }); },
  hint() { tone(1180, 0.3, { type: 'sine', gain: 0.07, slide: 500 }); },
  tick() { tone(980, 0.05, { type: 'square', gain: 0.035 }); },
  levelClear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, { type: 'triangle', gain: 0.12, delay: i * 0.11 })); },
  gameOver() { [392, 330, 262].forEach((f, i) => tone(f, 0.4, { type: 'triangle', gain: 0.1, delay: i * 0.16 })); },
  click() { tone(740, 0.06, { type: 'triangle', gain: 0.06 }); },
};
