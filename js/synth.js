// A Web Audio take on SynthLand's VA Poly core (engines/va-poly): oscillator,
// 24 dB low-pass with its own ADSR, amp ADSR, ensemble chorus.
//
// The oscillator here is a bank of sine partials instead of a band-limited saw,
// so that the overtones can be squished along with the scale: partial n sits at
// f0 * n^stretch, and stretch = 1 gives the ordinary harmonic series.

export const PRESETS = {
  poly: { name: 'Poly saw', wave: 'saw', cutoff: 2000, res: 0.1, env: 0.5, key: 0.5, f: [0.005, 0.4, 0.3, 0.3], a: [0.003, 0.3, 0.8, 0.25], chorus: 0.5 },
  keys: { name: 'Soft keys', wave: 'soft', cutoff: 3000, res: 0.05, env: 0.6, key: 0.5, f: [0.002, 0.25, 0.1, 0.3], a: [0.002, 0.6, 0.25, 0.35], chorus: 0.3 },
  organ: { name: 'Reed organ', wave: 'square', cutoff: 1800, res: 0.1, env: 0.1, key: 0.6, f: [0.02, 0.3, 0.8, 0.2], a: [0.02, 0.1, 1, 0.12], chorus: 0.6 },
  sine: { name: 'Pure sine', wave: 'sine', cutoff: 18000, res: 0, env: 0, key: 0, f: [0.005, 0.1, 1, 0.1], a: [0.008, 0.2, 0.8, 0.2], chorus: 0 },
};

const TOP_HZ = 17000;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function partialAmps(wave, count) {
  const amps = [];
  for (let n = 1; n <= count; n++) {
    let a = 0;
    if (wave === 'saw') a = 1 / n;
    else if (wave === 'soft') a = 1 / Math.pow(n, 1.6);
    else if (wave === 'square') a = n % 2 ? 1 / n : 0;
    else if (n === 1) a = 1;
    if (a) amps.push({ n, a });
  }
  return amps;
}

// Attack, decay to sustain, then release from wherever the envelope is at tOff.
function adsr(param, t, tOff, [A, D, S, R], peak) {
  param.setValueAtTime(0, t);
  if (tOff <= t + A) {
    param.linearRampToValueAtTime((peak * (tOff - t)) / A, tOff);
  } else {
    param.linearRampToValueAtTime(peak, t + A);
    param.setTargetAtTime(peak * S, t + A, D / 3);
    param.setValueAtTime(peak * (S + (1 - S) * Math.exp(-(tOff - t - A) / (D / 3))), tOff);
  }
  param.setTargetAtTime(0, tOff, R / 3);
}

export class Synth {
  constructor() {
    this.ctx = null;
    this.preset = PRESETS.poly;
    this.voices = new Set();
    this.volume = 0.8;
  }

  // Must first be called from a user gesture.
  resume() {
    if (!this.ctx) this.build();
    if (this.ctx.state !== 'running') this.ctx.resume();
  }

  build() {
    const ctx = (this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }));
    this.bus = ctx.createGain();
    this.dry = ctx.createGain();
    this.wet = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 6;
    this.master = ctx.createGain();
    this.master.gain.value = this.volume;

    // Ensemble chorus: two slowly modulated delay lines, one per side.
    const merge = ctx.createChannelMerger(2);
    [[0.012, 0.51], [0.016, 0.83]].forEach(([time, rate], side) => {
      const delay = ctx.createDelay(0.05);
      delay.delayTime.value = time;
      const lfo = ctx.createOscillator();
      const depth = ctx.createGain();
      lfo.frequency.value = rate;
      depth.gain.value = 0.003;
      lfo.connect(depth).connect(delay.delayTime);
      lfo.start();
      this.bus.connect(delay).connect(merge, 0, side);
    });
    merge.connect(this.wet);

    this.bus.connect(this.dry);
    this.dry.connect(comp);
    this.wet.connect(comp);
    comp.connect(this.master).connect(ctx.destination);
    this.setPreset(this.preset);
  }

  setPreset(preset) {
    this.preset = preset;
    if (!this.ctx) return;
    this.wet.gain.value = preset.chorus * 0.7;
    this.dry.gain.value = 1 - preset.chorus * 0.3;
  }

  setVolume(v) {
    this.volume = v;
    if (this.ctx) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.02);
  }

  // meta is handed back to retune() so the caller can recompute the pitch.
  noteOn({ f0, stretch = 1, time, dur, level = 0.3, partials = 16, meta }) {
    const ctx = this.ctx, p = this.preset;
    const t = Math.max(time, ctx.currentTime);
    const tOff = t + Math.max(dur, 0.03);
    const tEnd = tOff + p.a[3] * 2 + 0.05;

    const amps = partialAmps(p.wave, partials);
    const sum = amps.reduce((s, x) => s + x.a, 0);
    const rms = Math.sqrt(amps.reduce((s, x) => s + x.a * x.a, 0));
    // Partials that have collapsed onto each other add in phase, so back off.
    const pileUp = 1 + (sum / rms - 1) * clamp(1 - stretch / 0.25, 0, 1);

    const f1 = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter();
    const fc = Math.min(16000, p.cutoff * Math.pow(clamp(f0, 20, 8000) / 261.63, p.key));
    for (const f of [f1, f2]) {
      f.type = 'lowpass';
      f.frequency.value = fc;
      adsr(f.detune, t, tOff, p.f, p.env * 4800);
    }
    f1.Q.value = p.res * 12;
    f2.Q.value = 0;

    const amp = ctx.createGain();
    adsr(amp.gain, t, tOff, p.a, level / rms / pileUp);
    f1.connect(f2).connect(amp).connect(this.bus);

    const oscs = amps.map(({ n, a }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const hz = f0 * Math.pow(n, stretch);
      osc.frequency.value = clamp(hz, 1, 20000);
      g.gain.value = hz < TOP_HZ ? a : 0;
      osc.connect(g).connect(f1);
      osc.start(t);
      osc.stop(tEnd);
      return { osc, g, n, a };
    });

    const voice = { oscs, amp, meta };
    this.voices.add(voice);
    oscs[0].osc.onended = () => { amp.disconnect(); this.voices.delete(voice); };
  }

  // fn(meta) returns { f0, stretch } for each sounding or scheduled voice.
  retune(fn) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const v of this.voices) {
      const r = fn(v.meta);
      if (!r) continue;
      for (const { osc, g, n, a } of v.oscs) {
        const hz = r.f0 * Math.pow(n, r.stretch);
        osc.frequency.setTargetAtTime(clamp(hz, 1, 20000), now, 0.02);
        g.gain.setTargetAtTime(hz < TOP_HZ ? a : 0, now, 0.02);
      }
    }
  }

  stopAll() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const v of this.voices) {
      v.amp.gain.cancelScheduledValues(now);
      v.amp.gain.setTargetAtTime(0, now, 0.015);
      for (const { osc } of v.oscs) osc.stop(now + 0.15);
    }
  }
}
