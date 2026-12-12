// NOEL ARK main theme "Lanterns over the Ark": an original 64-bar loop.
// Pure data and arrangement only; audio.js renders it with Web Audio synthesis.
//
//  bars  1- 8  Intro     music box and pads, D major
//  bars  9-24  Theme A   celesta melody over a gentle pulse
//  bars 25-40  Theme B   flute melody, harp and sleigh bells, pivot to E
//  bars 41-56  Climax    Theme A in E on strings with a celesta descant
//  bars 57-64  Outro     a quiet turnaround whose A7 leads back into bar 1
export const BGM_TEMPO = 84;
export const BEATS_PER_BAR = 4;

const NOTE_PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const accidental = sign => sign === '#' ? 1 : sign === 'b' ? -1 : 0;
const mod12 = n => ((n % 12) + 12) % 12;

export function noteToMidi(name) {
  const match = /^([a-g])([#b]?)(\d)$/.exec(name);
  if (!match) throw Error('Bad note ' + name);
  return 12 * (Number(match[3]) + 1) + NOTE_PC[match[1]] + accidental(match[2]);
}

// "a4/1 r/.5 f#5/1.5" -> notes with beat offsets; durations are in beats.
export function parsePhrase(text) {
  let beat = 0;
  const notes = [];
  for (const token of text.trim().split(/\s+/)) {
    const [name, length] = token.split('/');
    const dur = Number(length);
    if (!(dur > 0)) throw Error('Bad duration ' + token);
    if (name !== 'r') notes.push({ beat, midi: noteToMidi(name), dur });
    beat += dur;
  }
  return { notes, beats: beat };
}

const QUALITIES = {
  '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10],
  m6: [0, 3, 7, 9], m9: [0, 3, 7, 10, 14], sus4: [0, 5, 7], '7sus4': [0, 5, 7, 10]
};

export function parseChord(symbol, transpose = 0) {
  const match = /^([A-G])([#b]?)(maj7|m7|m6|m9|m|7sus4|sus4|7)?(?:\/([A-G])([#b]?))?$/.exec(symbol);
  if (!match) throw Error('Bad chord ' + symbol);
  const root = mod12(LETTER_PC[match[1]] + accidental(match[2]) + transpose);
  const bass = match[4] ? mod12(LETTER_PC[match[4]] + accidental(match[5]) + transpose) : root;
  return { symbol, root, bass, pcs: QUALITIES[match[3] || ''].map(i => mod12(root + i)) };
}

// Lowest midi note >= low with this pitch class.
const above = (pc, low) => low + mod12(pc - low);
// Close voicing in G3..F#4 keeps the pads' voice leading smooth; five-note chords drop the root.
export function voicePad(chord) {
  const pcs = chord.pcs.length > 4 ? chord.pcs.slice(1) : chord.pcs;
  return pcs.map(pc => above(pc, 55)).sort((a, b) => a - b);
}
const tonesIn = (chord, low, high) => {
  const tones = [];
  for (let n = low; n < high; n++) if (chord.pcs.includes(n % 12)) tones.push(n);
  return tones;
};
const upDown = tones => tones.length < 3 ? tones : [...tones, ...tones.slice(1, -1).reverse()];

const INTRO_CHORDS = ['D', 'Gmaj7/D', 'D', 'Gmaj7/D', 'Bm7', 'Gmaj7', 'Em7', 'Asus4 A7'];
const INTRO_MELODY = ['r/4', 'r/4', 'r/4', 'r/4', 'r/4', 'r/4', 'r/4', 'r/3 f#4/.5 g4/.5'];

const THEME_A_CHORDS = [
  'D', 'A/C#', 'Bm7', 'F#m7', 'Gmaj7', 'D/F#', 'Em7', 'Asus4 A',
  'D', 'A/C#', 'Bm7', 'F#m7 B7', 'Em7', 'Gm6', 'D/A Bm7', 'Em7 A7'
];
const THEME_A_MELODY = [
  'a4/1 d5/1 f#5/1.5 e5/.5', 'e5/1.5 c#5/.5 a4/2', 'b4/1 d5/1 f#5/1 a5/1', 'a5/1.5 f#5/.5 c#5/2',
  'b4/1 d5/1 f#5/1.5 g5/.5', 'a5/2 f#5/1 d5/1', 'e5/1 g5/1 b5/1 a5/.5 g5/.5', 'd5/1.5 e5/.5 c#5/2',
  'a4/1 d5/1 f#5/1.5 e5/.5', 'e5/1 a5/1 g5/.5 f#5/.5 e5/1', 'f#5/1.5 d5/.5 b4/2', 'c#5/1 e5/1 d#5/1 f#5/1',
  'g5/1.5 f#5/.5 e5/1 b4/1', 'bb4/1 d5/1 e5/1 g5/1', 'f#5/1 a5/1 b5/1.5 a5/.5', 'g5/1 f#5/.5 e5/.5 c#5/1 a4/1'
];

const THEME_B_CHORDS = [
  'Gmaj7', 'A/G', 'F#m7', 'Bm7', 'Em7', 'A7', 'Dmaj7', 'D7',
  'Gmaj7', 'A/G', 'F#m7', 'B7', 'Em7', 'Gm6', 'Asus4 A', 'B7sus4 B7'
];
const THEME_B_MELODY = [
  'f#5/3 g5/.5 a5/.5', 'e5/3 c#5/1', 'c#5/1.5 e5/.5 a5/2', 'f#5/3 d5/.5 e5/.5',
  'g5/1.5 f#5/.5 e5/1 d5/1', 'c#5/1 e5/1 g5/1.5 f#5/.5', 'f#5/2 e5/1 c#5/1', 'd5/2 c5/1 a4/1',
  'b4/1 d5/1 f#5/2', 'e5/1.5 f#5/.5 g5/1 a5/1', 'a5/2 c#6/1 a5/1', 'b5/1.5 a5/.5 f#5/1 d#5/1',
  'e5/3 g5/1', 'g5/1.5 e5/.5 d5/1 bb4/1', 'a4/1 d5/1 c#5/2', 'e5/2 d#5/1 f#5/1'
];

const OUTRO_CHORDS = ['Gmaj7', 'D/F#', 'Em7', 'Gm6', 'D/A', 'Bm7', 'Em9', 'Asus4 A7'];
const OUTRO_MELODY = [
  'b5/2 a5/1 f#5/1', 'a5/3 r/1', 'g5/2 f#5/1 e5/1', 'e5/2 d5/1 bb4/1',
  'f#5/3 r/1', 'b4/1 d5/1 f#5/2', 'f#5/2 e5/1 d5/1', 'e5/2 c#5/1 e5/1'
];

const climaxLayers = () => ({ pad: 1, bass: 'drive', arp: 'box', arpLevel: .85, shaker: 1, sleigh: true, kick: [0, 2] });

// Each section: chords and melody per bar, a transposition and a layer plan per bar.
export const SECTIONS = [
  {
    id: 'intro', lead: 'celesta', leadLevel: .8, chords: INTRO_CHORDS, melody: INTRO_MELODY,
    layers: i => ({ pad: .7, bass: i >= 4 ? 'whole' : null, bassLevel: .6, arp: 'box', arpLevel: 1, glint: i === 0 })
  },
  {
    id: 'theme-a', lead: 'celesta', leadLevel: 1, chords: THEME_A_CHORDS, melody: THEME_A_MELODY,
    layers: i => ({ pad: .65, bass: 'half', bassLevel: .8, arp: i < 8 ? 'boxq' : 'harp', arpLevel: .7, glint: i === 8 })
  },
  {
    id: 'theme-b', lead: 'flute', leadLevel: 1, chords: THEME_B_CHORDS, melody: THEME_B_MELODY,
    layers: i => ({ pad: .8, bass: 'pulse', bassLevel: .85, arp: 'harp', arpLevel: .8, shaker: i >= 8 ? .6 : 0, kick: i === 15 ? [0, 2, 3] : null })
  },
  {
    id: 'climax', lead: 'strings', leadLevel: 1, descant: .5, transpose: 2,
    chords: THEME_A_CHORDS.slice(0, 15), melody: THEME_A_MELODY.slice(0, 15),
    layers: i => ({ ...climaxLayers(), glint: i === 0 || i === 8 })
  },
  {
    id: 'turn', lead: 'strings', leadLevel: .95, descant: .5, chords: ['Cmaj7'], melody: ['e5/1 g5/1 b5/2'],
    layers: () => ({ ...climaxLayers(), kick: [0] })
  },
  {
    id: 'outro', lead: 'celesta', leadLevel: .85, chords: OUTRO_CHORDS, melody: OUTRO_MELODY,
    layers: i => ({ pad: .6, bass: 'whole', bassLevel: .7, arp: 'box', arpLevel: .75, shaker: i < 4 ? .4 : 0 })
  }
];

export const BGM_BARS = SECTIONS.reduce((sum, section) => sum + section.chords.length, 0);
export const LOOP_BEATS = BGM_BARS * BEATS_PER_BAR;

// Deterministic humanization: the loop sounds the same on every pass and in tests.
function seeded(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function bassEvents(push, chord, start, beats, pattern, level) {
  const root = above(chord.bass, 38);
  // Over a slash chord the second note is the chord root, never a fifth of the bass note.
  const other = chord.bass !== chord.root ? above(chord.root, 38) : above(chord.root + 7, 38);
  const plans = {
    whole: [[0, beats, root]],
    half: beats === 4 ? [[0, 2, root], [2, 2, other]] : [[0, beats, root]],
    pulse: [[0, 1, root], [1, 1, other], [2, 1, root + 12], [3, 1, other]],
    drive: [[0, 1.5, root], [1.5, .5, other], [2, 1, root + 12], [3, 1, other]]
  };
  for (const [beat, dur, midi] of plans[pattern]) {
    if (beat < beats) push({ beat: start + beat, kind: 'bass', midi, dur: Math.min(dur, beats - beat), vel: level * (beat === 0 ? 1 : .82) });
  }
}

function arpEvents(push, chord, start, beats, pattern, level) {
  const step = pattern === 'boxq' ? 1 : .5;
  const tones = pattern === 'harp' ? tonesIn(chord, 52, 72) : upDown(tonesIn(chord, 74, 88));
  const kind = pattern === 'harp' ? 'harp' : 'box';
  for (let i = 0; i * step < beats; i++) {
    const offbeat = (i * step) % 1 !== 0;
    push({ beat: start + i * step, kind, midi: tones[i % tones.length], dur: step, vel: level * (offbeat ? .72 : 1), humanize: true });
  }
}

export function compileScore() {
  const events = [], random = seeded(20261224);
  let bar = 0;
  const push = event => {
    if (event.humanize) event.offset = (random() - .5) * .012;
    delete event.humanize;
    events.push({ offset: 0, ...event });
  };
  for (const section of SECTIONS) {
    const transpose = section.transpose || 0;
    section.chords.forEach((symbols, i) => {
      const barStart = (bar + i) * BEATS_PER_BAR, layers = section.layers(i);
      const segments = symbols.split(' '), segmentBeats = BEATS_PER_BAR / segments.length;
      segments.forEach((symbol, k) => {
        const chord = parseChord(symbol, transpose), start = barStart + k * segmentBeats;
        if (layers.pad) for (const midi of voicePad(chord)) push({ beat: start, kind: 'pad', midi, dur: segmentBeats, vel: layers.pad });
        if (layers.bass) bassEvents(push, chord, start, segmentBeats, layers.bass, layers.bassLevel ?? 1);
        if (layers.arp) arpEvents(push, chord, start, segmentBeats, layers.arp, layers.arpLevel ?? 1);
        if (layers.glint && k === 0) push({ beat: start, kind: 'celesta', midi: voicePad(chord).at(-1) + 24, dur: 2, vel: .35 });
      });
      if (layers.shaker) {
        for (let e = 0; e < 8; e++) push({ beat: barStart + e / 2, kind: 'shaker', dur: .5, vel: layers.shaker * (e % 2 ? 1 : .55), bright: !!layers.sleigh && e % 2 === 1, humanize: true });
      }
      for (const beat of layers.kick || []) push({ beat: barStart + beat, kind: 'kick', dur: 1, vel: beat === 0 ? 1 : .7 });
      // A gentle swell across each four-bar phrase.
      const phrase = [0.92, 1, 1.06, .96][i % 4];
      for (const note of parsePhrase(section.melody[i]).notes) {
        const strong = note.beat % 2 === 0;
        const vel = section.leadLevel * phrase * (strong ? 1 : .88) * (.97 + random() * .06);
        const midi = note.midi + transpose;
        push({ beat: barStart + note.beat, kind: section.lead, midi, dur: note.dur, vel, humanize: true });
        if (section.descant) push({ beat: barStart + note.beat, kind: 'celesta', midi: midi + 12, dur: note.dur, vel: vel * section.descant, humanize: true });
      }
    });
    bar += section.chords.length;
  }
  events.sort((a, b) => a.beat - b.beat);
  return { events, bars: bar, beats: bar * BEATS_PER_BAR, tempo: BGM_TEMPO };
}
