// Tiny WebAudio synth: no sound files, no network. Created lazily on the
// first user gesture; M toggles mute.
export function createAudio() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === "suspended") void ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, gain, when) {
    const c = ensure();
    if (!c || muted) return;
    const t0 = c.currentTime + (when || 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    click() { tone(660, 0.06, "square", 0.05); },
    select() { tone(520, 0.07, "triangle", 0.09); },
    cut() { tone(440, 0.05, "triangle", 0.07); },
    error() { tone(160, 0.22, "sawtooth", 0.08); tone(120, 0.25, "sawtooth", 0.06, 0.05); },
    weld() { tone(523, 0.12, "triangle", 0.12); tone(659, 0.12, "triangle", 0.12, 0.09); tone(784, 0.22, "triangle", 0.12, 0.18); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, "triangle", 0.11, i * 0.11)); },
  };
}
