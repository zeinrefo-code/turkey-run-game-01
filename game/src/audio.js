// All sound is synthesized with WebAudio — no audio files. A gobble when the
// turkey jumps, a bright blip for corn, a low thud for a stumble, a little
// arpeggio for escaping, and a sad slide whistle for getting caught.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    gobble() {
      // Three fast descending clucks: gob-bob-bob.
      tone(520, 0.07, 'square', 0.08, 0, 380);
      tone(480, 0.07, 'square', 0.08, 0.08, 340);
      tone(430, 0.09, 'square', 0.08, 0.16, 300);
    },
    corn() {
      tone(880, 0.09, 'sine', 0.12, 0, 1320);
    },
    thud() {
      tone(140, 0.18, 'sine', 0.22, 0, 55);
      tone(90, 0.22, 'triangle', 0.18, 0.02, 40);
    },
    escape() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.14, i * 0.11));
    },
    caught() {
      tone(600, 0.5, 'sawtooth', 0.07, 0, 180);
      tone(300, 0.4, 'sawtooth', 0.06, 0.1, 90);
    },
  };
}
