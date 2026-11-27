// All sound is synthesised with WebAudio: no audio files, no network.
// The context only starts after a real gesture, so screenshot mode stays silent.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) return context;
    try {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      if (!Ctor) return null;
      context = new Ctor();
    } catch {
      context = null;
    }
    return context;
  }

  function tone(freq, at, dur, type, gainValue) {
    const ctx = ensure();
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + at);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + at);
    gain.gain.exponentialRampToValueAtTime(gainValue, ctx.currentTime + at + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(ctx.currentTime + at);
    osc.stop(ctx.currentTime + at + dur + 0.05);
  }

  return {
    unlock() {
      const ctx = ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    jump() {
      tone(320, 0, 0.12, 'square', 0.05);
      tone(520, 0.05, 0.12, 'square', 0.04);
    },
    // A two-note gobble when the turkey grabs corn.
    gobble() {
      tone(660, 0, 0.07, 'triangle', 0.08);
      tone(520, 0.07, 0.07, 'triangle', 0.08);
      tone(700, 0.14, 0.09, 'triangle', 0.07);
    },
    feather() {
      tone(880, 0, 0.1, 'sine', 0.07);
      tone(1174, 0.08, 0.16, 'sine', 0.06);
    },
    thud() {
      tone(120, 0, 0.2, 'sawtooth', 0.12);
      tone(70, 0.05, 0.25, 'sine', 0.14);
    },
    caught() {
      tone(392, 0, 0.16, 'sawtooth', 0.08);
      tone(311, 0.16, 0.16, 'sawtooth', 0.08);
      tone(233, 0.32, 0.4, 'sawtooth', 0.09);
    },
    escaped() {
      [523, 659, 784, 1046].forEach((freq, i) => tone(freq, i * 0.12, 0.22, 'triangle', 0.08));
    },
  };
}
