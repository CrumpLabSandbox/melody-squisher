// Pitch maths and song building.

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const CHORDS = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], dim: [0, 3, 6] };

export function noteToMidi(name) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) throw new Error(`Bad note name: ${name}`);
  return (Number(m[3]) + 1) * 12 + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}

export const midiToName = (m) => NAMES[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1);
export const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

// The squish. A note keeps its number of 12-tone steps from the tonic, but the
// "octave" those 12 steps divide is `cents` wide instead of 1200.
export function squishHz(midi, tonic, cents) {
  return midiToHz(tonic) * Math.pow(2, ((midi - tonic) * cents) / 14400);
}

const tokens = (s) => s.split(/\s+/).filter((t) => t && t !== '|');

export function buildSong(def) {
  const tr = def.transpose || 0;
  const tonic = noteToMidi(def.tonic) + tr;
  const notes = [];

  let t = 0;
  for (const tok of tokens(def.melody)) {
    const [name, dur] = tok.split(':');
    const d = dur === undefined ? def.unit || 1 : Number(dur);
    if (name !== 'R') notes.push({ t, d, m: noteToMidi(name) + tr, part: 'mel' });
    t += d;
  }
  const length = t;

  // Chords sit in the octave just under the tonic, with a bass root an octave
  // below that, and are struck again at every bar line.
  let c = 0;
  for (const tok of tokens(def.chords || '')) {
    const [sym, dur] = tok.split(':');
    const end = c + Number(dur);
    const m = /^([A-G][#b]?)(.*)$/.exec(sym);
    while (c < end - 1e-9) {
      const nextBar = def.pickup + (Math.floor((c - def.pickup) / def.bar + 1e-9) + 1) * def.bar;
      const stop = Math.min(end, nextBar);
      if (m) {
        const root = noteToMidi(m[1] + '4') + tr;
        const under = (p) => tonic - 12 + ((((p - tonic) % 12) + 12) % 12);
        for (const iv of CHORDS[m[2]] || CHORDS['']) {
          notes.push({ t: c, d: stop - c, m: under(root + iv), part: 'chd' });
        }
        notes.push({ t: c, d: stop - c, m: under(root) - 12, part: 'bass' });
      }
      c = stop;
    }
  }
  if (def.chords && Math.abs(c - length) > 1e-6) {
    console.warn(`${def.id}: melody is ${length} beats but chords are ${c}`);
  }

  notes.sort((a, b) => a.t - b.t);
  return { id: def.id, title: def.title, bpm: def.bpm, bar: def.bar, pickup: def.pickup, tonic, length, notes, chordBeats: c };
}

// Krumhansl-Kessler key profiles, used to guess the home note of a MIDI file.
const MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const MINOR = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];

function guessTonicPc(notes) {
  const hist = new Array(12).fill(0);
  for (const n of notes) hist[n.m % 12] += n.d;
  const corr = (profile, shift) => {
    const mh = hist.reduce((a, b) => a + b) / 12;
    const mp = profile.reduce((a, b) => a + b) / 12;
    let num = 0, dh = 0, dp = 0;
    for (let i = 0; i < 12; i++) {
      const h = hist[(i + shift) % 12] - mh;
      const p = profile[i] - mp;
      num += h * p; dh += h * h; dp += p * p;
    }
    return num / Math.sqrt(dh * dp || 1);
  };
  let best = 0, bestR = -Infinity;
  for (let pc = 0; pc < 12; pc++) {
    const r = Math.max(corr(MAJOR, pc), corr(MINOR, pc));
    if (r > bestR) { bestR = r; best = pc; }
  }
  return best;
}

export function songFromMidi(parsed, title) {
  const first = parsed.notes[0].t;
  const notes = parsed.notes.map((n) => ({ t: n.t - first, d: n.d, m: n.m, part: 'midi' }));
  const length = Math.ceil(Math.max(...notes.map((n) => n.t + n.d)));
  const pc = guessTonicPc(notes);
  const total = notes.reduce((a, n) => a + n.d, 0);
  const mean = notes.reduce((a, n) => a + n.m * n.d, 0) / total;
  const tonic = Math.round((mean - pc) / 12) * 12 + pc;
  return { id: 'midi', title, bpm: Math.round(parsed.bpm), bar: 4, pickup: 0, tonic, length, notes, chordBeats: length };
}
