// Zero-asset procedural sound effects using Web Audio API.

export function createAudio() {
  let ctx = null;
  let enabled = true;

  function ensure() {
    if (!enabled) return null;
    if (!ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      ctx = new Ctx();
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function tone({ freq = 220, endFreq = freq, duration = 0.12, type = "sine", gain = 0.05, when = 0 }) {
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t0 + duration);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function noise({ duration = 0.12, gain = 0.03, low = 600, high = 3000, when = 0 }) {
    const c = ensure();
    if (!c) return;
    const length = Math.max(1, Math.floor(c.sampleRate * duration));
    const buffer = c.createBuffer(1, length, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buffer;
    const band = c.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = (low + high) / 2;
    band.Q.value = 0.7;
    const g = c.createGain();
    const t0 = c.currentTime + when;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(band);
    band.connect(g);
    g.connect(c.destination);
    src.start(t0);
    src.stop(t0 + duration + 0.02);
  }

  return {
    unlock() { ensure(); },
    light() {
      tone({ freq: 320, endFreq: 180, duration: 0.07, type: "triangle", gain: 0.035 });
      noise({ duration: 0.04, gain: 0.015, low: 900, high: 2500 });
    },
    heavy() {
      tone({ freq: 180, endFreq: 90, duration: 0.16, type: "sawtooth", gain: 0.04 });
      noise({ duration: 0.09, gain: 0.03, low: 500, high: 1800 });
    },
    block() {
      tone({ freq: 900, endFreq: 500, duration: 0.08, type: "square", gain: 0.02 });
      noise({ duration: 0.05, gain: 0.018, low: 1400, high: 3600 });
    },
    special(fighterId) {
      if (fighterId === "kora") {
        tone({ freq: 110, endFreq: 45, duration: 0.35, type: "sine", gain: 0.07 });
        noise({ duration: 0.25, gain: 0.04, low: 120, high: 700 });
      } else {
        tone({ freq: 520, endFreq: 220, duration: 0.22, type: "sawtooth", gain: 0.045 });
        tone({ freq: 780, endFreq: 320, duration: 0.12, type: "triangle", gain: 0.02, when: 0.02 });
      }
    },
    ko() {
      tone({ freq: 220, endFreq: 70, duration: 0.5, type: "triangle", gain: 0.06 });
      tone({ freq: 440, endFreq: 110, duration: 0.45, type: "sine", gain: 0.03, when: 0.03 });
      noise({ duration: 0.25, gain: 0.02, low: 200, high: 900, when: 0.02 });
    },
    round() {
      tone({ freq: 660, endFreq: 880, duration: 0.12, type: "triangle", gain: 0.03 });
      tone({ freq: 880, endFreq: 990, duration: 0.18, type: "triangle", gain: 0.03, when: 0.12 });
    },
    setEnabled(v) { enabled = v; },
  };
}
