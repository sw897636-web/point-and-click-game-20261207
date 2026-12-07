// Tiny WebAudio sound effects: every sound is an oscillator, no audio files,
// no network. Created lazily on the first player gesture (browsers block
// audio before one). M toggles mute.

let ctx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function audio() {
  if (ctx === null) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when = 0) {
  const ac = audio();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t0 = ac.currentTime + when;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playSound(name) {
  if (muted) return;
  if (name === 'click') tone(660, 0.07, 'triangle', 0.12);
  else if (name === 'talk') { tone(520, 0.06, 'sine', 0.1); tone(780, 0.06, 'sine', 0.08, 0.07); }
  else if (name === 'pickup') { tone(880, 0.09, 'sine', 0.14); tone(1318, 0.12, 'sine', 0.12, 0.08); }
  else if (name === 'unlock') { tone(392, 0.08, 'square', 0.06); tone(523, 0.08, 'square', 0.06, 0.09); tone(784, 0.14, 'square', 0.06, 0.18); }
  else if (name === 'error') tone(180, 0.16, 'sawtooth', 0.07);
  else if (name === 'bake') { tone(523, 0.12, 'triangle', 0.12); tone(659, 0.12, 'triangle', 0.12, 0.11); tone(784, 0.2, 'triangle', 0.12, 0.22); }
  else if (name === 'win') {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.22, 'triangle', 0.13, i * 0.12));
  }
}
