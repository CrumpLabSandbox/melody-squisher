# melody-squisher

Play a tune you know, then shrink or stretch the octave it lives in and hear what happens.

A normal octave is a doubling of frequency (A 440 to A 880), cut into 12 equal steps. Here the octave can be any size from nothing up to two normal octaves. Each melody keeps its step counts from its home note, so a note `s` steps from a home note at `f` Hz sounds at `f * 2^(s * cents / 14400)`, where `cents` is the size of the octave (1200 is normal).

- 20 public-domain tunes with simple chords, in `js/songs.js`. You can also load a MIDI file.
- `js/synth.js` is a Web Audio version of SynthLand's VA Poly. Its oscillator is a bank of sine partials, so the overtones can be squished to match the scale.
- No build step. Open `index.html` through any static server, for example `python3 -m http.server`.

Published with GitHub Pages via GitHub Actions on every push to `main`.
