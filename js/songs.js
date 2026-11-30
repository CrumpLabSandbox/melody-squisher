// Built-in tunes, all public domain.
//
// Notation
//   melody: "G4:.75 A4 R:2 ..."  note name, optional ":beats" (default is `unit`, or 1).
//           "R" is a rest and "|" is only there for the reader.
//   chords: "C:3 G7:3 -:1 ..."   chord symbol and beats. "-" is no chord.
//   tonic:  the home note as written. This is the pitch that stays put when squishing.
//   transpose: semitones applied to everything, so tunes can be written in C or A minor.
//   bar / pickup: beats per bar and beats before the first bar line.

export const SONGS = [
  {
    id: 'happy-birthday', title: 'Happy Birthday', tonic: 'C5', transpose: -5, bpm: 108, bar: 3, pickup: 1,
    melody: `G4:.75 G4:.25 | A4 G4 C5 | B4:2 G4:.75 G4:.25 | A4 G4 D5 | C5:2 G4:.75 G4:.25 |
             G5 E5 C5 | B4 A4 F5:.75 F5:.25 | E5 C5 D5 | C5:3`,
    chords: `-:1 C:3 G:3 G7:3 C:3 C:3 F:3 C:2 G7:1 C:3`,
  },
  {
    id: 'star-spangled-banner', title: 'The Star-Spangled Banner', tonic: 'C4', transpose: -2, bpm: 92, bar: 3, pickup: 1,
    melody: `G4:.75 E4:.25 | C4 E4 G4 | C5:2 E5:.75 D5:.25 | C5 E4 F#4 | G4:2 G4:.5 G4:.5 |
             E5:1.5 D5:.5 C5 | B4:2 A4:.5 B4:.5 | C5 C5 G4 | E4 C4 G4:.75 E4:.25 |
             C4 E4 G4 | C5:2 E5:.75 D5:.25 | C5 E4 F#4 | G4:2 G4:.5 G4:.5 |
             E5:1.5 D5:.5 C5 | B4:2 A4:.5 B4:.5 | C5 C5 G4 | E4 C4 E5:.5 E5:.5 |
             E5 F5 G5 | G5:2 F5:.5 E5:.5 | D5 E5 F5 | F5:2 F5 |
             E5:1.5 D5:.5 C5 | B4:2 A4:.5 B4:.5 | C5 E4 F#4 | G4:2 G4 |
             C5 C5 C5:.5 B4:.5 | A4 A4 A4 | D5 F5:.5 E5:.5 D5:.5 C5:.5 | C5 B4 G4:.5 G4:.5 |
             C5:1.5 D5:.5 E5:.5 F5:.5 | G5:2 C5:.5 D5:.5 | E5:1.5 F5:.5 D5 | C5:2`,
    chords: `-:1 C:3 C:3 D7:3 G:3 C:3 G:3 C:3 C:3
             C:3 C:3 D7:3 G:3 C:3 G:3 C:3 C:3
             C:3 C:3 G7:3 G7:3 C:3 G:3 D7:3 G:3
             C:3 F:3 Dm:3 C:1 G:2 C:3 C:3 C:2 G7:1 C:2`,
  },
  {
    id: 'mary-had-a-little-lamb', title: 'Mary Had a Little Lamb', tonic: 'C4', transpose: 5, bpm: 120, bar: 4, pickup: 0,
    melody: `E4 D4 C4 D4 | E4 E4 E4:2 | D4 D4 D4:2 | E4 G4 G4:2 |
             E4 D4 C4 D4 | E4 E4 E4 E4 | D4 D4 E4 D4 | C4:4`,
    chords: `C:4 C:4 G7:4 C:4 C:4 C:4 G7:4 C:4`,
  },
  {
    id: 'twinkle-twinkle', title: 'Twinkle, Twinkle, Little Star', tonic: 'C4', transpose: 0, bpm: 104, bar: 4, pickup: 0,
    melody: `C4 C4 G4 G4 | A4 A4 G4:2 | F4 F4 E4 E4 | D4 D4 C4:2 |
             G4 G4 F4 F4 | E4 E4 D4:2 | G4 G4 F4 F4 | E4 E4 D4:2 |
             C4 C4 G4 G4 | A4 A4 G4:2 | F4 F4 E4 E4 | D4 D4 C4:2`,
    chords: `C:4 F:2 C:2 F:2 C:2 G7:2 C:2
             C:2 F:2 C:2 G7:2 C:2 F:2 C:2 G7:2
             C:4 F:2 C:2 F:2 C:2 G7:2 C:2`,
  },
  {
    id: 'ode-to-joy', title: 'Ode to Joy', tonic: 'C4', transpose: 2, bpm: 126, bar: 4, pickup: 0,
    melody: `E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | E4:1.5 D4:.5 D4:2 |
             E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2 |
             D4 D4 E4 C4 | D4 E4:.5 F4:.5 E4 C4 | D4 E4:.5 F4:.5 E4 D4 | C4 D4 G3:2 |
             E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 | D4:1.5 C4:.5 C4:2`,
    chords: `C:4 G:4 C:4 C:2 G:2 C:4 G:4 C:4 G:2 C:2
             G:2 C:2 G:2 C:2 G:2 C:2 C:1 D:1 G:2
             C:4 G:4 C:4 G:2 C:2`,
  },
  {
    id: 'amazing-grace', title: 'Amazing Grace', tonic: 'G4', transpose: 0, bpm: 84, bar: 3, pickup: 1,
    melody: `D4 | G4:2 B4:.5 G4:.5 | B4:2 A4 | G4:2 E4 | D4:2 D4 |
             G4:2 B4:.5 G4:.5 | B4:2 A4 | D5:3 | D5:2 B4 |
             D5:1.5 B4:.5 D5:.5 B4:.5 | G4:2 D4 | E4:1.5 G4:.5 G4:.5 E4:.5 | D4:2 D4 |
             G4:2 B4:.5 G4:.5 | B4:2 A4 | G4:3 | G4:2`,
    chords: `-:1 G:3 G:3 C:3 G:3 G:3 G:3 D:3 D:3
             G:3 G:3 C:3 G:3 G:3 G:2 D7:1 G:3 G:2`,
  },
  {
    id: 'row-your-boat', title: 'Row, Row, Row Your Boat', tonic: 'C4', transpose: 0, bpm: 165, bar: 3, pickup: 0,
    melody: `C4:1.5 C4:1.5 | C4 D4:.5 E4:1.5 | E4 D4:.5 E4 F4:.5 | G4:3 |
             C5:.5 C5:.5 C5:.5 G4:.5 G4:.5 G4:.5 | E4:.5 E4:.5 E4:.5 C4:.5 C4:.5 C4:.5 |
             G4 F4:.5 E4 D4:.5 | C4:3`,
    chords: `C:3 C:3 C:3 C:3 C:3 C:3 C:1.5 G7:1.5 C:3`,
  },
  {
    id: 'frere-jacques', title: 'Frère Jacques', tonic: 'C4', transpose: 5, bpm: 120, bar: 4, pickup: 0,
    melody: `C4 D4 E4 C4 | C4 D4 E4 C4 | E4 F4 G4:2 | E4 F4 G4:2 |
             G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 | G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 |
             C4 G3 C4:2 | C4 G3 C4:2`,
    chords: `C:4 C:4 C:4 C:4 C:4 C:4 C:1 G:1 C:2 C:1 G:1 C:2`,
  },
  {
    id: 'jingle-bells', title: 'Jingle Bells', tonic: 'C4', transpose: 5, bpm: 184, bar: 4, pickup: 0,
    melody: `E4 E4 E4:2 | E4 E4 E4:2 | E4 G4 C4:1.5 D4:.5 | E4:4 |
             F4 F4 F4:1.5 F4:.5 | F4 E4 E4 E4:.5 E4:.5 | E4 D4 D4 E4 | D4:2 G4:2 |
             E4 E4 E4:2 | E4 E4 E4:2 | E4 G4 C4:1.5 D4:.5 | E4:4 |
             F4 F4 F4:1.5 F4:.5 | F4 E4 E4 E4:.5 E4:.5 | G4 G4 F4 D4 | C4:4`,
    chords: `C:4 C:4 C:4 C:4 F:4 C:4 D7:4 G7:4
             C:4 C:4 C:4 C:4 F:4 C:4 G7:4 C:4`,
  },
  {
    id: 'yankee-doodle', title: 'Yankee Doodle', tonic: 'C5', transpose: -5, bpm: 220, bar: 4, pickup: 0,
    melody: `C5 C5 D5 E5 | C5 E5 D5 G4 | C5 C5 D5 E5 | C5:2 B4:2 |
             C5 C5 D5 E5 | F5 E5 D5 C5 | B4 G4 A4 B4 | C5:2 C5:2 |
             A4:1.5 B4:.5 A4 G4 | A4 B4 C5:2 | G4:1.5 A4:.5 G4 F4 | E4:2 G4:2 |
             A4:1.5 B4:.5 A4 G4 | A4 B4 C5 A4 | G4 C5 B4 D5 | C5:2 C5:2`,
    chords: `C:4 C:2 G:2 C:4 C:2 G:2 C:4 F:4 G7:4 C:4
             F:4 F:4 G7:4 C:4 F:4 F:4 C:2 G7:2 C:4`,
  },
  {
    id: 'london-bridge', title: 'London Bridge', tonic: 'C4', transpose: 2, bpm: 120, bar: 4, pickup: 0,
    melody: `G4:1.5 A4:.5 G4 F4 | E4 F4 G4:2 | D4 E4 F4:2 | E4 F4 G4:2 |
             G4:1.5 A4:.5 G4 F4 | E4 F4 G4:2 | D4:2 G4:2 | E4 C4:3`,
    chords: `C:4 C:4 G7:4 C:4 C:4 C:4 G7:4 C:4`,
  },
  {
    id: 'oh-susanna', title: 'Oh! Susanna', tonic: 'C4', transpose: 2, bpm: 168, bar: 4, pickup: 1,
    melody: `C4:.5 D4:.5 | E4 G4 G4:1.5 A4:.5 | G4 E4 C4:1.5 D4:.5 | E4 E4 D4 C4 | D4:3 C4:.5 D4:.5 |
             E4 G4 G4:1.5 A4:.5 | G4 E4 C4:1.5 D4:.5 | E4 E4 D4 D4 | C4:4 |
             F4:2 F4:2 | A4 A4:2 A4 | G4 G4 E4 C4 | D4:3 C4:.5 D4:.5 |
             E4 G4 G4:1.5 A4:.5 | G4 E4 C4:1.5 D4:.5 | E4 E4 D4 D4 | C4:3`,
    chords: `-:1 C:4 C:4 C:4 G7:4 C:4 C:4 C:2 G7:2 C:4
             F:4 F:4 C:4 G7:4 C:4 C:4 C:2 G7:2 C:3`,
  },
  {
    id: 'when-the-saints', title: 'When the Saints Go Marching In', tonic: 'C4', transpose: 5, bpm: 190, bar: 4, pickup: 3,
    melody: `C4 E4 F4 | G4:4 | R C4 E4 F4 | G4:4 | R C4 E4 F4 | G4:2 E4:2 | C4:2 E4:2 | D4:4 |
             R E4 E4 D4 | C4:3 C4 | E4:2 G4:2 | G4:2 F4:4 E4 F4 | G4:2 E4:2 | C4:2 D4:2 | C4:4`,
    chords: `-:3 C:4 C:4 C:4 C:4 C:4 C:4 G7:4 G7:4 C:4 C7:4 F:4 F:4 C:4 C:2 G7:2 C:4`,
  },
  {
    id: 'auld-lang-syne', title: 'Auld Lang Syne', tonic: 'C4', transpose: 5, bpm: 100, bar: 4, pickup: 1,
    melody: `G3 | C4:1.5 C4:.5 C4 E4 | D4:1.5 C4:.5 D4 E4 | C4:1.5 C4:.5 E4 G4 | A4:3 A4 |
             G4:1.5 E4:.5 E4 C4 | D4:1.5 C4:.5 D4 E4 | C4:1.5 A3:.5 A3 G3 | C4:3 A4 |
             G4:1.5 E4:.5 E4 C4 | D4:1.5 C4:.5 D4 A4 | G4:1.5 E4:.5 E4 G4 | A4:3 A4 |
             G4:1.5 E4:.5 E4 C4 | D4:1.5 C4:.5 D4 E4 | C4:1.5 A3:.5 A3 G3 | C4:3`,
    chords: `-:1 C:4 G:4 C:4 F:4 C:4 G:4 F:3 G7:1 C:4
             C:4 G:4 C:4 F:4 C:4 G:4 F:3 G7:1 C:3`,
  },
  {
    id: 'greensleeves', title: 'Greensleeves', tonic: 'A4', transpose: -5, bpm: 126, bar: 3, pickup: 1,
    melody: `A4 | C5:2 D5 | E5:1.5 F#5:.5 E5 | D5:2 B4 | G4:1.5 A4:.5 B4 |
             C5:2 A4 | A4:1.5 G#4:.5 A4 | B4:2 G#4 | E4:2 A4 |
             C5:2 D5 | E5:1.5 F#5:.5 E5 | D5:2 B4 | G4:1.5 A4:.5 B4 |
             C5:1.5 B4:.5 A4 | G#4:1.5 F#4:.5 G#4 | A4:3 | A4:3 |
             G5:3 | G5:1.5 F#5:.5 E5 | D5:2 B4 | G4:1.5 A4:.5 B4 |
             C5:2 A4 | A4:1.5 G#4:.5 A4 | B4:2 G#4 | E4:3 |
             G5:3 | G5:1.5 F#5:.5 E5 | D5:2 B4 | G4:1.5 A4:.5 B4 |
             C5:1.5 B4:.5 A4 | G#4:1.5 F#4:.5 G#4 | A4:3 | A4:2`,
    chords: `-:1 Am:3 Am:3 G:3 G:3 Am:3 Am:3 E:3 E:3
             Am:3 Am:3 G:3 G:3 Am:3 E:3 Am:3 Am:3
             C:3 C:3 G:3 G:3 Am:3 Am:3 E:3 E:3
             C:3 C:3 G:3 G:3 Am:3 E:3 Am:3 Am:2`,
  },
  {
    id: 'silent-night', title: 'Silent Night', tonic: 'C4', transpose: -2, bpm: 96, bar: 3, pickup: 0,
    melody: `G4:1.5 A4:.5 G4 | E4:3 | G4:1.5 A4:.5 G4 | E4:3 |
             D5:2 D5 | B4:3 | C5:2 C5 | G4:3 |
             A4:2 A4 | C5:1.5 B4:.5 A4 | G4:1.5 A4:.5 G4 | E4:3 |
             A4:2 A4 | C5:1.5 B4:.5 A4 | G4:1.5 A4:.5 G4 | E4:3 |
             D5:2 D5 | F5:1.5 D5:.5 B4 | C5:3 | E5:3 |
             C5 G4 E4 | G4:1.5 F4:.5 D4 | C4:3 | C4:3`,
    chords: `C:3 C:3 C:3 C:3 G7:3 G7:3 C:3 C:3
             F:3 F:3 C:3 C:3 F:3 F:3 C:3 C:3
             G7:3 G7:3 C:3 C:3 C:3 G7:3 C:3 C:3`,
  },
  {
    id: 'take-me-out', title: 'Take Me Out to the Ball Game', tonic: 'C4', transpose: 0, bpm: 168, bar: 3, pickup: 0,
    melody: `C4:2 C5 | A4 G4 E4 | G4:3 | D4:3 | C4:2 C5 | A4 G4 E4 | G4:6 |
             A4 G#4 A4 | E4 F4 G4 | A4:2 F4 | D4:3 | A4:2 A4 | A4 B4 C5 | D5 B4 A4 | G4 E4 D4 |
             C4:2 C5 | A4 G4 E4 | G4:3 | D4:2 D4 | C4 D4 E4 | F4 G4 A4:5 A4 B4 |
             C5:3 | D5:3 | E5 C5 A4 | G4 E4 D4 | C4:3 | D4:3 | C4:3`,
    chords: `C:3 C:3 G7:3 G7:3 C:3 C:3 G7:3 G7:3
             Am:3 Am:3 Dm:3 Dm:3 D7:3 D7:3 G7:3 G7:3
             C:3 C:3 G7:3 G7:3 C:3 F:3 F:3 F:3
             C:3 G7:3 Am:3 C:3 C:3 G7:3 C:3`,
  },
  {
    id: 'fur-elise', title: 'Für Elise', tonic: 'A4', transpose: 0, bpm: 132, bar: 3, pickup: 1, unit: 0.5,
    melody: `E5 D#5 | E5 D#5 E5 B4 D5 C5 | A4:1 R C4 E4 A4 | B4:1 R E4 G#4 B4 | C5:1 R E4 E5 D#5 |
             E5 D#5 E5 B4 D5 C5 | A4:1 R C4 E4 A4 | B4:1 R E4 C5 B4 | A4:1 R B4 C5 D5 |
             E5:1.5 G4 F5 E5 | D5:1.5 F4 E5 D5 | C5:1.5 E4 D5 C5 | B4:1 R E4 E5 D#5 |
             E5 D#5 E5 B4 D5 C5 | A4:1 R C4 E4 A4 | B4:1 R E4 G#4 B4 | C5:1 R E4 E5 D#5 |
             E5 D#5 E5 B4 D5 C5 | A4:1 R C4 E4 A4 | B4:1 R E4 C5 B4 | A4:3`,
    chords: `-:1 -:3 Am:3 E:3 Am:3 -:3 Am:3 E:3 Am:3
             C:3 G:3 Am:3 E:3 -:3 Am:3 E:3 Am:3 -:3 Am:3 E:3 Am:3`,
  },
  {
    id: 'pop-goes-the-weasel', title: 'Pop Goes the Weasel', tonic: 'C4', transpose: 5, bpm: 170, bar: 3, pickup: 0,
    melody: `C4 C4:.5 D4 D4:.5 | E4:.5 G4:.5 E4:.5 C4 G3:.5 | C4 C4:.5 D4 D4:.5 | E4:1.5 C4 G3:.5 |
             C4 C4:.5 D4 D4:.5 | E4:.5 G4:.5 E4:.5 C4:1.5 | A4:1.5 D4 F4:.5 | E4:1.5 C4:1.5`,
    chords: `C:1.5 G7:1.5 C:3 C:1.5 G7:1.5 C:3 C:1.5 G7:1.5 C:3 F:1.5 G7:1.5 C:3`,
  },
  {
    id: 'joy-to-the-world', title: 'Joy to the World', tonic: 'C4', transpose: 2, bpm: 108, bar: 4, pickup: 0,
    melody: `C5:2 B4:1.5 A4:.5 | G4:3 F4 | E4:2 D4:2 | C4:3 G4 | A4:3 A4 | B4:3 B4 | C5:3 C5 |
             C5 B4 A4 G4 | G4:1.5 F4:.5 E4 C5 | C5 B4 A4 G4 | G4:1.5 F4:.5 E4 E4 |
             E4 E4 E4 E4:.5 F4:.5 | G4:3 F4:.5 E4:.5 | D4 D4 D4 D4:.5 E4:.5 | F4:3 E4:.5 D4:.5 |
             C4 C5:2 A4 | G4:1.5 F4:.5 E4 F4 | E4:2 D4:2 | C4:4`,
    chords: `C:4 C:4 C:2 G7:2 C:4 F:4 G:4 C:4
             C:4 C:4 C:4 C:4 C:4 C:4 G7:4 G7:4
             C:3 F:1 C:4 C:2 G7:2 C:4`,
  },
];
