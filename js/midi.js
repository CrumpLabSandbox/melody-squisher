// Minimal Standard MIDI File reader: note on/off and the first tempo.
// Times come back in beats (quarter notes). Drums (channel 10) are dropped.

export function parseMidi(buffer) {
  const d = new DataView(buffer);
  let p = 0;
  const u8 = () => d.getUint8(p++);
  const u32 = () => { const v = d.getUint32(p); p += 4; return v; };
  const str = (n) => { let s = ''; for (let i = 0; i < n; i++) s += String.fromCharCode(u8()); return s; };
  const vlq = () => { let v = 0, b; do { b = u8(); v = (v << 7) | (b & 0x7f); } while (b & 0x80); return v; };

  if (d.byteLength < 14 || str(4) !== 'MThd') throw new Error('That does not look like a MIDI file.');
  const headerLen = u32();
  const division = d.getUint16(p + 4);
  p += headerLen;
  if (division & 0x8000) throw new Error('MIDI files with SMPTE timing are not supported.');

  const notes = [];
  let bpm = null;

  while (p + 8 <= d.byteLength) {
    const id = str(4);
    const end = p + 4 + d.getUint32(p);
    p += 4;
    if (id !== 'MTrk') { p = end; continue; }

    let tick = 0, running = 0;
    const open = new Map();
    while (p < end) {
      tick += vlq();
      let status = d.getUint8(p);
      if (status & 0x80) { p++; if (status < 0xf0) running = status; } else status = running;
      if (!status) throw new Error('The MIDI file is damaged.');

      if (status === 0xff) {
        const type = u8();
        const len = vlq();
        if (type === 0x51 && len === 3 && bpm === null) {
          bpm = 6e7 / ((d.getUint8(p) << 16) | (d.getUint8(p + 1) << 8) | d.getUint8(p + 2));
        }
        p += len;
      } else if (status === 0xf0 || status === 0xf7) {
        p += vlq();
      } else {
        const kind = status & 0xf0, ch = status & 0x0f;
        if (kind === 0x90 || kind === 0x80) {
          const note = u8(), vel = u8();
          const key = ch * 128 + note;
          if (kind === 0x90 && vel > 0) {
            if (!open.has(key)) open.set(key, tick);
          } else if (open.has(key)) {
            const on = open.get(key);
            open.delete(key);
            if (ch !== 9) notes.push({ t: on / division, d: Math.max((tick - on) / division, 0.05), m: note });
          }
        } else p += kind === 0xc0 || kind === 0xd0 ? 1 : 2;
      }
    }
    p = end;
  }

  if (!notes.length) throw new Error('No notes found in that MIDI file.');
  notes.sort((a, b) => a.t - b.t);
  return { notes, bpm: bpm || 120 };
}
