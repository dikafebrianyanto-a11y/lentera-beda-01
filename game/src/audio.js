// audio.js — bunyi prosedural WebAudio: temuan, salah, petunjuk, menang, dan musik latar gamelan ringan.

let ctx = null;
let muted = false;
let musicTimer = null;
let noteStep = 0;

// Tangga nada pelog sederhana untuk musik latar yang tenang.
const PELOG = [261.63, 293.66, 311.13, 392.0, 440.0, 523.25, 587.33, 622.25];
const MELODY = [0, 2, 4, 3, 2, 1, 2, 0, 4, 5, 4, 3, 2, 3, 1, 0];

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, { type = "sine", dur = 0.22, vol = 0.16, delay = 0, slide = 0 } = {}) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  find(combo = 1) {
    const base = 660 + Math.min(combo, 8) * 55;
    tone(base, { type: "triangle", dur: 0.16, vol: 0.2 });
    tone(base * 1.5, { type: "sine", dur: 0.26, vol: 0.18, delay: 0.07 });
    tone(base * 2, { type: "sine", dur: 0.34, vol: 0.1, delay: 0.14 });
  },
  miss() {
    tone(196, { type: "sawtooth", dur: 0.2, vol: 0.07, slide: -70 });
    tone(147, { type: "sawtooth", dur: 0.26, vol: 0.06, delay: 0.06, slide: -40 });
  },
  hint() {
    tone(1174.66, { type: "sine", dur: 0.4, vol: 0.13 });
    tone(1567.98, { type: "sine", dur: 0.5, vol: 0.1, delay: 0.1 });
  },
  click() { tone(880, { type: "triangle", dur: 0.07, vol: 0.08 }); },
  coin() {
    tone(1318.5, { type: "square", dur: 0.09, vol: 0.05 });
    tone(1760, { type: "square", dur: 0.16, vol: 0.05, delay: 0.07 });
  },
  win() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
      tone(f, { type: "triangle", dur: 0.42, vol: 0.17, delay: i * 0.13 }));
    tone(261.63, { type: "sine", dur: 1.1, vol: 0.1, delay: 0.1 });
  },
  lose() {
    [392, 349.23, 311.13, 261.63].forEach((f, i) =>
      tone(f, { type: "triangle", dur: 0.4, vol: 0.13, delay: i * 0.18 }));
  },
  unlock() {
    tone(783.99, { type: "triangle", dur: 0.2, vol: 0.14 });
    tone(1046.5, { type: "triangle", dur: 0.34, vol: 0.14, delay: 0.11 });
  },
};

export function startMusic() {
  if (musicTimer || muted) return;
  const playStep = () => {
    if (muted) return;
    const note = PELOG[MELODY[noteStep % MELODY.length]];
    tone(note, { type: "sine", dur: 0.85, vol: 0.045 });
    tone(note * 2, { type: "sine", dur: 0.5, vol: 0.014 });
    if (noteStep % 4 === 0) tone(130.81, { type: "sine", dur: 1.6, vol: 0.05 });
    if (noteStep % 8 === 4) tone(196, { type: "sine", dur: 1.4, vol: 0.04 });
    noteStep++;
  };
  playStep();
  musicTimer = setInterval(playStep, 640);
}

export function setMuted(value) {
  muted = value;
  if (muted && musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  if (!muted) startMusic();
  return muted;
}

export function isMuted() { return muted; }
