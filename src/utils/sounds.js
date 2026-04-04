let audioCtx = null;

function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function playTone(freq, duration = 0.15, type = "sine", volume = 0.12) {
  try {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = volume;
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch { /* silent fail */ }
}

/** Soft click for UI interactions */
export function playClick() {
  playTone(800, 0.06, "sine", 0.05);
}

/** Rising chime for KZ start */
export function playKZStart() {
  playTone(523, 0.12, "sine", 0.1);
  setTimeout(() => playTone(659, 0.12, "sine", 0.1), 130);
  setTimeout(() => playTone(784, 0.2, "sine", 0.12), 260);
}

/** Falling tone for KZ end */
export function playKZEnd() {
  playTone(784, 0.12, "sine", 0.1);
  setTimeout(() => playTone(659, 0.12, "sine", 0.1), 130);
  setTimeout(() => playTone(523, 0.2, "sine", 0.08), 260);
}

/** Success chime */
export function playSuccess() {
  playTone(523, 0.1, "sine", 0.08);
  setTimeout(() => playTone(659, 0.1, "sine", 0.08), 100);
  setTimeout(() => playTone(784, 0.1, "sine", 0.08), 200);
  setTimeout(() => playTone(1047, 0.3, "sine", 0.1), 300);
}
