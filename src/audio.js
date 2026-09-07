let actx = null;

function ensureAudio() {
  try {
    if (!actx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) actx = new Ctx();
    }
    if (actx && actx.state === 'suspended') actx.resume();
  } catch {
    // Audio is a nice-to-have; never let it block gameplay (e.g. no audio
    // device, restrictive policy, or a headless test environment).
    actx = null;
  }
}

function tone(freq, start, dur, type, vol) {
  if (!actx) return;
  try {
    const t0 = actx.currentTime + start;
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol || 0.2, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(actx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  } catch {
    // ignore — see ensureAudio() above
  }
}

export function sfxTap() { ensureAudio(); tone(440, 0, 0.08, 'square', 0.10); }
export function sfxPop() { ensureAudio(); tone(520, 0, 0.12, 'triangle', 0.20); }
export function sfxGood() {
  ensureAudio();
  tone(523.25, 0, 0.12, 'sine', 0.22);
  tone(659.25, 0.1, 0.14, 'sine', 0.22);
  tone(783.99, 0.2, 0.22, 'sine', 0.24);
}
export function sfxOops() {
  ensureAudio();
  tone(300, 0, 0.15, 'sine', 0.15);
  tone(220, 0.12, 0.2, 'sine', 0.13);
}
// A single sharp electronic beep, like a checkout barcode scanner reading
// an item successfully.
export function sfxScan() { ensureAudio(); tone(2200, 0, 0.07, 'square', 0.16); }
// A bright, metallic coin-drop "cha-ching" — the classic two-note rising
// coin pling, distinct from sfxGood so a completed shop checkout reads as
// "you got paid" rather than an ordinary correct answer.
export function sfxCoin() {
  ensureAudio();
  tone(987.77, 0, 0.07, 'square', 0.18);
  tone(1318.51, 0.06, 0.16, 'square', 0.22);
}
export { ensureAudio };
