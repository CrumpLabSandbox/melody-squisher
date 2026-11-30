import { SONGS } from './songs.js';
import { buildSong, songFromMidi, squishHz, midiToHz, midiToName } from './music.js';
import { parseMidi } from './midi.js';
import { Synth, PRESETS } from './synth.js';

const NORMAL = 1200, MAX = 2400, SNAP = 18;
const LOOKAHEAD = 0.18;
const PLAY_ICON = 'M8 5v14l11-7z', STOP_ICON = 'M6 6h12v12H6z';
// Level and partial count per part. MIDI files can be dense, so they run lighter.
const PARTS = {
  mel: { level: 0.3, partials: 16 },
  chd: { level: 0.075, partials: 10 },
  bass: { level: 0.12, partials: 8 },
  midi: { level: 0.14, partials: 10 },
};
const SQUISH_PRESETS = [
  [0, 'Flat'], [300, 'Quarter'], [600, 'Half'], [Math.round(1200 * Math.log2(700 / 440)), '440 → 700'],
  [NORMAL, 'Normal'], [1902, 'Tritave 3:1'], [MAX, 'Double'],
];

const $ = (id) => document.getElementById(id);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

const songs = SONGS.map(buildSong);
const synth = new Synth();
const state = {
  song: songs[0],
  cents: NORMAL,
  visCents: NORMAL,
  bpm: songs[0].bpm,
  playing: false,
  loop: true,
  chords: true,
  match: false,
  seg: null, // { t0, beat0, bpm }: audio time t0 is beat beat0
  prevSeg: null,
  idx: 0,
  seekBeat: 0,
  timer: null,
};

const hzFor = (m) => squishHz(m, state.song.tonic, state.cents);
const stretch = () => (state.match ? state.cents / NORMAL : 1);

// ---------- transport ----------

const timeAt = (beat) => state.seg.t0 + ((beat - state.seg.beat0) * 60) / state.seg.bpm;

function playhead() {
  if (!state.playing) return state.seekBeat;
  const now = synth.ctx.currentTime;
  const seg = state.prevSeg && now < state.seg.t0 ? state.prevSeg : state.seg;
  return clamp(seg.beat0 + ((now - seg.t0) * seg.bpm) / 60, 0, state.song.length);
}

function sound(note, time, seconds) {
  if (!state.chords && (note.part === 'chd' || note.part === 'bass')) return;
  const f0 = hzFor(note.m);
  if (f0 < 20 || f0 > 16000) return;
  synth.noteOn({ f0, stretch: stretch(), time, dur: seconds, meta: note, ...PARTS[note.part] });
}

function tick() {
  if (!state.playing) return;
  const { song } = state;
  const horizon = synth.ctx.currentTime + LOOKAHEAD;
  for (;;) {
    while (state.idx < song.notes.length && timeAt(song.notes[state.idx].t) < horizon) {
      const n = song.notes[state.idx++];
      sound(n, timeAt(n.t), (n.d * 60 * 0.94) / state.seg.bpm);
    }
    if (state.idx < song.notes.length) return;
    const end = timeAt(song.length);
    if (!state.loop) {
      if (synth.ctx.currentTime > end + 0.3) stop(true);
      return;
    }
    // Leave one beat of air, then go round again.
    const next = end + 60 / state.seg.bpm;
    if (next >= horizon) return;
    state.prevSeg = state.seg;
    state.seg = { t0: next, beat0: 0, bpm: state.bpm };
    state.idx = 0;
  }
}

function play(fromBeat = state.seekBeat) {
  synth.resume();
  synth.stopAll();
  if (fromBeat >= state.song.length - 0.01) fromBeat = 0;
  state.seg = { t0: synth.ctx.currentTime + 0.08, beat0: fromBeat, bpm: state.bpm };
  state.prevSeg = null;
  state.idx = state.song.notes.findIndex((n) => n.t >= fromBeat - 1e-6);
  if (state.idx < 0) state.idx = state.song.notes.length;
  state.playing = true;
  clearInterval(state.timer);
  state.timer = setInterval(tick, 25);
  tick();
  $('play-icon').setAttribute('d', STOP_ICON);
  $('play').setAttribute('aria-label', 'Stop');
}

function stop(finished = false) {
  state.seekBeat = finished ? 0 : playhead();
  state.playing = false;
  clearInterval(state.timer);
  synth.stopAll();
  $('play-icon').setAttribute('d', PLAY_ICON);
  $('play').setAttribute('aria-label', 'Play');
}

function setTempo(bpm) {
  if (state.playing) {
    const now = synth.ctx.currentTime;
    if (now >= state.seg.t0) state.seg = { t0: now, beat0: playhead(), bpm };
    else state.seg.bpm = bpm;
  }
  state.bpm = bpm;
  $('tempo').value = bpm;
  $('tempo-out').value = bpm;
}

// ---------- squish ----------

function setCents(cents, from) {
  state.cents = clamp(Math.round(cents), 0, MAX);
  const c = state.cents, ratio = Math.pow(2, c / 1200);
  if (from !== 'slider') $('squish').value = c;
  if (from !== 'hz') $('top-hz').value = Math.round(440 * ratio);
  const pct = Math.round((c / NORMAL) * 100);
  $('mode').textContent = c === NORMAL ? 'Normal' : c < NORMAL ? `Squished to ${pct}%` : `Stretched to ${pct}%`;
  $('s-cents').textContent = `${c} cents`;
  $('s-ratio').textContent = `${ratio.toFixed(3)} : 1`;
  $('s-step').textContent = `${(c / 12).toFixed(1)} cents`;
  for (const b of $('presets').children) b.setAttribute('aria-pressed', Number(b.dataset.cents) === c);
  layoutKeys();
  retune();
  saveHash();
}

function retune() {
  synth.retune((note) => ({ f0: clamp(hzFor(note.m), 1, 20000), stretch: stretch() }));
}

// ---------- songs ----------

function selectSong(song) {
  const wasPlaying = state.playing;
  if (wasPlaying) stop();
  state.song = song;
  state.seekBeat = 0;
  setTempo(song.bpm);
  for (const b of $('songs').children) b.setAttribute('aria-pressed', b.dataset.id === song.id);
  $('s-tonic').textContent = `${midiToName(song.tonic)} · ${midiToHz(song.tonic).toFixed(0)} Hz`;
  const drawn = song.notes.filter((n) => n.part !== 'bass').map((n) => n.m - song.tonic);
  song.lo = Math.min(-2, ...drawn);
  song.hi = Math.max(2, ...drawn);
  buildKeys();
  saveHash();
  if (wasPlaying) play(0);
}

function addSongChip(song) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = song.title;
  b.dataset.id = song.id;
  b.addEventListener('click', () => { selectSong(song); if (!state.playing) play(0); });
  $('songs').append(b);
  return b;
}

async function loadMidi(file) {
  const msg = $('midi-msg');
  msg.hidden = false;
  try {
    const song = songFromMidi(parseMidi(await file.arrayBuffer()), file.name.replace(/\.midi?$/i, ''));
    $('songs').querySelector('[data-id="midi"]')?.remove();
    addSongChip(song);
    selectSong(song);
    msg.textContent = `Loaded ${song.notes.length} notes. Home note guessed as ${midiToName(song.tonic)}.`;
  } catch (err) {
    msg.textContent = err.message || 'Could not read that file.';
  }
}

// ---------- keys ----------

function buildKeys() {
  const keys = $('keys');
  keys.textContent = '';
  for (let s = -12; s <= 12; s++) {
    const m = state.song.tonic + s;
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.s = s;
    b.title = midiToName(m);
    if ([1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12)) b.className = 'sharp';
    if (s === 0) b.className = 'home';
    b.style.zIndex = s === 0 ? 3 : b.className ? 2 : 1;
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      synth.resume();
      synth.noteOn({ f0: hzFor(m), stretch: stretch(), time: synth.ctx.currentTime, dur: 0.45, meta: { m }, ...PARTS.mel });
      b.classList.add('down');
      setTimeout(() => b.classList.remove('down'), 200);
    });
    keys.append(b);
  }
  layoutKeys();
}

// Keys sit where their pitch is, so they bunch up as the octave shrinks.
function layoutKeys() {
  const scale = (state.cents / MAX) * 46;
  for (const b of $('keys').children) {
    b.style.left = `${50 + (Number(b.dataset.s) / 12) * scale}%`;
    b.style.width = `max(5px, calc(${scale / 12}% - 2px))`;
  }
}

// ---------- piano roll ----------

const roll = $('roll');
const g = roll.getContext('2d');
let colors = {};
function readColors() {
  const cs = getComputedStyle(document.documentElement);
  for (const k of ['ink', 'muted', 'accent', 'cool', 'chord', 'grid', 'grid-strong']) colors[k] = cs.getPropertyValue(`--${k}`).trim();
}
readColors();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readColors);

const PAD = { l: 10, r: 10, t: 12, b: 12 };
const rollX = (beat, w) => PAD.l + (beat / state.song.length) * (w - PAD.l - PAD.r);

function draw() {
  requestAnimationFrame(draw);
  const diff = state.cents - state.visCents;
  state.visCents = Math.abs(diff) < 1 ? state.cents : state.visCents + diff * 0.3;
  const vis = state.visCents;

  // The title gets squished too.
  const sx = vis <= NORMAL ? 0.3 + (0.7 * vis) / NORMAL : 1 + (0.3 * (vis - NORMAL)) / NORMAL;
  $('title').style.transform = `scale(${sx.toFixed(3)}, ${(1 / Math.sqrt(sx)).toFixed(3)})`;

  const dpr = window.devicePixelRatio || 1;
  const w = roll.clientWidth, h = roll.clientHeight;
  if (roll.width !== Math.round(w * dpr) || roll.height !== Math.round(h * dpr)) {
    roll.width = Math.round(w * dpr);
    roll.height = Math.round(h * dpr);
  }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);

  // The view is fixed in real pitch and sized to hold the tune at full stretch,
  // so squishing visibly pulls the notes in toward the home note.
  const { song } = state;
  const top = (song.hi + 1.5) * (MAX / NORMAL), bottom = (song.lo - 1.5) * (MAX / NORMAL);
  const y = (steps) => PAD.t + ((top - (steps * vis) / NORMAL) / (top - bottom)) * (h - PAD.t - PAD.b);

  // One line per scale step, heavier at each "octave".
  g.lineWidth = 1;
  for (let s = Math.floor(song.lo / 12) * 12 - 12; s <= song.hi + 24; s++) {
    const yy = y(s);
    if (yy < 0 || yy > h) continue;
    const octave = s % 12 === 0;
    g.strokeStyle = s === 0 ? colors.accent : octave ? colors['grid-strong'] : colors.grid;
    g.setLineDash(octave && s !== 0 ? [5, 5] : []);
    g.beginPath();
    g.moveTo(0, Math.round(yy) + 0.5);
    g.lineTo(w, Math.round(yy) + 0.5);
    g.stroke();
  }
  g.setLineDash([]);

  g.strokeStyle = colors.grid;
  for (let b = song.pickup; b < song.length; b += song.bar) {
    const x = Math.round(rollX(b, w)) + 0.5;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke();
  }

  const beat = playhead();
  for (const part of ['chd', 'midi', 'mel']) {
    const thick = part === 'chd' ? 5 : 8;
    for (const n of song.notes) {
      if (n.part !== part || (part === 'chd' && !state.chords)) continue;
      const x = rollX(n.t, w), nw = Math.max(2, rollX(n.t + n.d, w) - x - 1);
      const on = state.playing && beat >= n.t && beat < n.t + n.d;
      g.fillStyle = on ? colors.accent : part === 'chd' ? colors.chord : colors.cool;
      g.globalAlpha = part === 'chd' && !on ? 0.55 : 1;
      g.beginPath();
      g.roundRect(x, y(n.m - song.tonic) - thick / 2, nw, thick, thick / 2);
      g.fill();
    }
  }
  g.globalAlpha = 1;

  g.fillStyle = colors.muted;
  g.font = '11px ui-rounded, system-ui, sans-serif';
  g.textBaseline = 'bottom';
  g.fillText(`home note ${midiToHz(song.tonic).toFixed(0)} Hz`, 6, y(0) - 3);
  if (vis > 150) g.fillText(`one "octave" up ${squishHz(song.tonic + 12, song.tonic, vis).toFixed(0)} Hz`, 6, y(12) - 3);

  const px = rollX(beat, w);
  g.strokeStyle = colors.ink;
  g.lineWidth = 2;
  g.beginPath(); g.moveTo(px, 0); g.lineTo(px, h); g.stroke();
}

roll.addEventListener('click', (e) => {
  const w = roll.clientWidth;
  const beat = clamp(((e.offsetX - PAD.l) / (w - PAD.l - PAD.r)) * state.song.length, 0, state.song.length);
  if (state.playing) play(beat);
  else state.seekBeat = beat;
});

// ---------- share link ----------

let hashTimer;
function saveHash() {
  clearTimeout(hashTimer);
  hashTimer = setTimeout(() => {
    const p = new URLSearchParams();
    if (state.song.id !== 'midi') p.set('song', state.song.id);
    p.set('octave', state.cents);
    history.replaceState(null, '', `#${p}`);
  }, 250);
}

// ---------- wiring ----------

songs.forEach(addSongChip);

for (const [cents, label] of SQUISH_PRESETS) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.dataset.cents = cents;
  b.addEventListener('click', () => setCents(cents));
  $('presets').append(b);
}

for (const [id, preset] of Object.entries(PRESETS)) $('sound').add(new Option(preset.name, id));

$('play').addEventListener('click', () => (state.playing ? stop() : play()));
$('squish').addEventListener('input', (e) => {
  const v = Number(e.target.value);
  const snapped = Math.abs(v - NORMAL) <= SNAP ? NORMAL : v;
  setCents(snapped, snapped === v ? 'slider' : undefined);
});
$('top-hz').addEventListener('change', (e) => {
  const hz = clamp(Number(e.target.value) || 880, 440, 1760);
  setCents(1200 * Math.log2(hz / 440), 'hz');
  e.target.value = hz;
});
$('loop').addEventListener('change', (e) => { state.loop = e.target.checked; });
$('chords').addEventListener('change', (e) => { state.chords = e.target.checked; });
$('match').addEventListener('change', (e) => { state.match = e.target.checked; retune(); });
$('tempo').addEventListener('input', (e) => setTempo(Number(e.target.value)));
$('sound').addEventListener('change', (e) => synth.setPreset(PRESETS[e.target.value]));
$('volume').addEventListener('input', (e) => synth.setVolume(Number(e.target.value)));

$('midi-btn').addEventListener('click', () => $('midi-file').click());
$('midi-file').addEventListener('change', (e) => { if (e.target.files[0]) loadMidi(e.target.files[0]); e.target.value = ''; });
addEventListener('dragover', (e) => { e.preventDefault(); document.body.classList.add('dragging'); });
addEventListener('dragleave', () => document.body.classList.remove('dragging'));
addEventListener('drop', (e) => {
  e.preventDefault();
  document.body.classList.remove('dragging');
  if (e.dataTransfer.files[0]) loadMidi(e.dataTransfer.files[0]);
});

addEventListener('keydown', (e) => {
  if (e.code !== 'Space' || /^(INPUT|SELECT|BUTTON|TEXTAREA)$/.test(e.target.tagName)) return;
  e.preventDefault();
  state.playing ? stop() : play();
});

const params = new URLSearchParams(location.hash.slice(1));
selectSong(songs.find((s) => s.id === params.get('song')) || songs[0]);
setCents(params.has('octave') ? Number(params.get('octave')) || 0 : NORMAL);
requestAnimationFrame(draw);

// Handy in the console and for tests.
window.melodySquisher = { state, songs, synth, setCents, play, stop };
