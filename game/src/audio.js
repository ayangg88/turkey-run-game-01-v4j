// WebAudio synth: no audio files, every sound is built in code.
// A little banjo-ish pluck for jumps, a gobble for corn, a swish for the
// knife, an oven roar, a rising sting when the farmer closes in, a victory
// jingle on escape and a sad trombone on caught.
let context = null;
let muted = false;
let musicTimer = null;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (muted) stopMusic();
  return muted;
}

function audio() {
  if (context === null) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, seconds, type, gain, when, slideTo) {
  if (muted) return;
  const ctx = audio();
  if (!ctx) return;
  const start = ctx.currentTime + (when || 0);
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
  amp.gain.setValueAtTime(gain || 0.12, start);
  amp.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  osc.connect(amp);
  amp.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

function noise(seconds, gain, when, lowpass) {
  if (muted) return;
  const ctx = audio();
  if (!ctx) return;
  const start = ctx.currentTime + (when || 0);
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass || 1200;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain || 0.1, start);
  amp.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  source.connect(filter);
  filter.connect(amp);
  amp.connect(ctx.destination);
  source.start(start);
}

export const sfx = {
  jump() { tone(280, 0.16, 'triangle', 0.14, 0, 620); },
  land() { noise(0.08, 0.08, 0, 500); },
  gobble() {
    tone(520, 0.07, 'square', 0.09, 0, 380);
    tone(520, 0.07, 'square', 0.09, 0.09, 380);
    tone(660, 0.12, 'square', 0.09, 0.18, 420);
  },
  feather() { tone(880, 0.1, 'sine', 0.1, 0, 1320); tone(1320, 0.16, 'sine', 0.08, 0.1); },
  pie() { [523, 659, 784].forEach((f, i) => tone(f, 0.14, 'triangle', 0.1, i * 0.09)); },
  hurt() { tone(220, 0.3, 'sawtooth', 0.14, 0, 70); noise(0.2, 0.1, 0, 800); },
  swish() { noise(0.22, 0.12, 0, 2600); },
  oven() { noise(0.7, 0.16, 0, 700); tone(90, 0.7, 'sawtooth', 0.08, 0, 55); },
  sting() { tone(196, 0.5, 'sawtooth', 0.12, 0, 392); tone(185, 0.5, 'sawtooth', 0.1, 0.05, 370); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, i * 0.11)); },
  lose() { [392, 370, 349, 311].forEach((f, i) => tone(f, 0.4, 'sawtooth', 0.09, i * 0.28)); },
  click() { tone(700, 0.06, 'sine', 0.08); },
};

const BASS = [131, 131, 98, 110, 131, 131, 147, 165];
const LEAD = [392, 440, 523, 440, 392, 330, 294, 330];
let beat = 0;

export function startMusic() {
  if (muted || musicTimer !== null) return;
  musicTimer = window.setInterval(() => {
    const i = beat % 8;
    tone(BASS[i], 0.24, 'triangle', 0.05);
    if (beat % 2 === 0) tone(LEAD[i], 0.16, 'square', 0.025);
    beat += 1;
  }, 210);
}

export function stopMusic() {
  if (musicTimer !== null) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
}
