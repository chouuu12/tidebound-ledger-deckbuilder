// Procedural WebAudio sounds: no audio files. A tiny synth for UI, hits,
// card draws and a slow sea-shanty arpeggio loop during combat.

let ctx = null;
let musicTimer = null;
let step = 0;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur = 0.15, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  const ac = ensure(); if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator(); const gain = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function noise(dur = 0.12, vol = 0.14, freq = 900, delay = 0) {
  const ac = ensure(); if (!ac) return;
  const t = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const gain = ac.createGain(); gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.10); },
  draw() { noise(0.09, 0.07, 2400); },
  play() { noise(0.13, 0.12, 1600); tone(392, 0.12, 'triangle', 0.10); },
  hit() { noise(0.16, 0.22, 500); tone(140, 0.18, 'sawtooth', 0.14, 60); },
  bigHit() { noise(0.3, 0.3, 320); tone(90, 0.34, 'sawtooth', 0.2, 40); },
  block() { tone(220, 0.14, 'square', 0.08, 180); noise(0.08, 0.08, 3000); },
  hurt() { tone(196, 0.22, 'sawtooth', 0.14, 98); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'sine', 0.11, null, i * 0.09)); },
  coin() { tone(1320, 0.09, 'square', 0.07); tone(1760, 0.16, 'square', 0.07, null, 0.07); },
  power() { [262, 392, 523, 784].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, null, i * 0.08)); },
  poison() { tone(320, 0.3, 'sine', 0.12, 120); noise(0.2, 0.06, 700); },
  death() { tone(392, 0.5, 'triangle', 0.14, 65); },
  victory() { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.42, 'triangle', 0.13, null, i * 0.13)); },
  turn() { tone(494, 0.14, 'triangle', 0.10); tone(659, 0.18, 'triangle', 0.10, null, 0.1); },
};

// Slow minor-key shanty: D F A C | Bb A F D ... with a soft wave wash.
const SHANTY = [293.7, 349.2, 440, 523.3, 466.2, 440, 349.2, 293.7,
                261.6, 329.6, 392, 493.9, 440, 392, 329.6, 261.6];
export function startMusic() {
  if (musicTimer) return;
  const tick = () => {
    const f = SHANTY[step % SHANTY.length];
    tone(f, 0.55, 'triangle', 0.045);
    if (step % 4 === 0) tone(f / 2, 1.1, 'sine', 0.05);
    if (step % 8 === 4) noise(1.4, 0.018, 500);
    step++;
  };
  tick();
  musicTimer = setInterval(tick, 460);
}
export function stopMusic() {
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
}
