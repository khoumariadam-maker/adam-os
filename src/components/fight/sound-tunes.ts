// The four battle tracks, one for each place, written for this game. All have 24 bars: A (8) asks, B (8) answers higher up,
// C (8) pulls the floor away for four bars and climbs back. sound-music.ts plays them.

import type { StageId } from '@/lib/games/fight';
import type { Tone } from './sound-kit';

type Colour = Pick<Tone, 'type' | 'lp' | 'fm'>;
export interface Tune {
  bpm: number;
  /** Semitones from D. */
  key: number;
  /** How late every second sixteenth comes, as a share of one: a limp. */
  swing: number;
  loud: number;
  /** The chord under each bar, in semitones above the key; and which of them are minor. */
  chords: number[];
  minor: number[];
  /** The lead: a is the key note, one letter is a semitone, '.' is nothing, '-' holds. */
  lead: string[];
  // One line per part of the song (A, B, first and second half of C). x plays, 0 root, 7 fifth, 8 octave.
  bass: string[];
  kick: string[];
  snare: string[];
  hat: string[];
  /** What comes on top while someone is in his form or the time runs out. Same signs as the bass, three octaves up. */
  rush: string;
  voices: { lead: Colour; bass: Colour; arp: Colour; rush: Colour };
  /** What hits on the snare's beat. */
  beat: 'snare' | 'soft' | 'iron' | 'spark';
}

/** The Motherboard: D minor, straight and driving. */
const board: Tune = {
  bpm: 152, key: 0, swing: 0, loud: 1,
  chords: [
    0, 0, 3, 1, 0, 0, 8, 10,
    5, 7, 8, 10, 5, 7, 8, 7,
    0, 0, 1, 1, 8, 10, 7, 7,
  ],
  minor: [0, 5],
  lead: [
    'm..m..k.m..p..o.', 'k..h....h.k.m...', 'p..p..o.p..t..r.', 'n--.r--.u-r-n---',
    'm..m..k.m..p..o.', 'k..h....f.h.k.l.', 'm--.u--.t-r-p---', 'o--.k--.o.p.r.t.',
    'u-----t-r-----p-', 't-------p-o-l---', 'm---p---u---t-r-', 'o-------k---o-r-',
    'u-----t-r---y---', 'x-----t-o---l---', 'm.m.p.p.r.r.u.u.', 't.t.o.o.l.l.h...',
    '', '', '', '',
    'm-------p-------', 'o-------r-------', 't-----------l---', 'h.l.o.t.l.o.t.x.',
  ],
  bass: ['0..0..8.0..0.78.', '0.80.8080.80.878', '0.......0.....7.', '0.0.0.0.0.0.0.8.'],
  kick: ['x.....x.x..x....', 'x...x...x...x...', 'x...............', 'x...x...x...x...'],
  snare: ['....x.......x..x', '....x.......x...', '............x...', '....x...x...x.xx'],
  hat: ['x.x.x.x.x.x.x.x.', '..x...x...x...x.', '....x.......x...', 'x.xxx.xxx.xxx.xx'],
  rush: '0.80.80.80.80.87',
  voices: { lead: { type: 'pulse', lp: 3400 }, bass: { type: 'pulse', lp: [1300, 380] }, arp: { type: 'pulse', lp: 2600 }, rush: { type: 'pulse', lp: 3000 } },
  beat: 'snare',
};

/** The Cloud: F, with a raised fourth that never quite comes down. Half the drums, long notes, a lot of sky. */
const cloud: Tune = {
  bpm: 140, key: 3, swing: 0, loud: 1.05,
  chords: [
    0, 0, 2, 2, 9, 9, 5, 7,
    5, 7, 4, 9, 5, 7, 0, 0,
    8, 8, 10, 10, 0, 0, 7, 7,
  ],
  minor: [9, 4],
  lead: [
    'q---------o-l---', 'h-------j---l---', 's-------q---o---', 'l-------j-------',
    'm-----l-j-----h-', 'e-------h---j---', 'f---j---m---q---', 'o-----------l---',
    'q--o--m-----j---', 'o--m--l-----h---', 'l--j--h-----e---', 'j-------m-------',
    'q--o--m-----r---', 't-----o-----l---', 'm---------------', '....h.j.l.m.o.q.',
    '', '', '', '',
    'm---h---m---o---', 'q-------o---m---', 'o---l---o---q---', 'o-------........',
  ],
  bass: ['0.....0...7.8...', '0...0.8.0...7.8.', '0.......0.......', '0...0...0...8.7.'],
  kick: ['x.........x.....', 'x.....x...x.....', 'x...............', 'x...x...x...x.x.'],
  snare: ['........x.......', '....x.......x...', '................', '........x...x.xx'],
  hat: ['..x...x...x...x.', 'x.x.x.x.x.x.x.x.', '......x.......x.', 'x.x.x.x.x.x.x.x.'],
  rush: '0...7...8...7.8.',
  voices: { lead: { type: 'triangle', lp: 6000, fm: [2, 0.25] }, bass: { type: 'triangle', lp: [1800, 600] }, arp: { type: 'triangle', lp: 5000 }, rush: { type: 'triangle', lp: 6000, fm: [2, 0.4] } },
  beat: 'soft',
};

/** The Recycle Bin: C with a flat second, limping, beaten on old iron. */
const scrap: Tune = {
  bpm: 132, key: -2, swing: 0.3, loud: 1,
  chords: [
    0, 0, 1, 0, 0, 0, 10, 1,
    5, 5, 0, 0, 8, 1, 0, 0,
    1, 1, 0, 0, 1, 3, 1, 0,
  ],
  minor: [0, 5, 10],
  lead: [
    'm..h....i.h.f.h.', 'd...........b.a.', 'f..i....n.m.k.i.', 'h--------.......',
    'm..h....i.h.f.h.', 'p--..n..m-------', 'k..n..r...p.n.k.', 'n-----m-k---i---',
    'r---p-r-t---r-p-', 'm-------i---m---', 'p---n-p-r---p-n-', 'm-------h-------',
    'p--m--i-p--m--i-', 'r--n--k-r--n--i-', 'm-----------....', 'h.h.i.h.f.h.d.b.',
    '', '', '', '',
    'n.......n...p...', 'k---p---t-------', 'r---n---i-------', 'h-------m.......',
  ],
  bass: ['0..0....0.0...7.', '0.0.8...0.0.7.8.', '0.......0.......', '0.0.0.0.0.0.8.7.'],
  kick: ['x..x....x.x.....', 'x..x..x.x..x....', 'x.......x.......', 'x...x...x...x...'],
  snare: ['....x.......x.x.', '....x.......x..x', '....x.........x.', '....x..x....x.xx'],
  hat: ['x..xx..xx..xx..x', 'x.x.x.x.x.x.x.x.', 'x...............', 'x..xx..xx..xx.xx'],
  rush: '0.0.7.0.0.0.8.7.',
  voices: { lead: { type: 'sawtooth', lp: [2600, 1100], fm: [0.5, 0.25] }, bass: { type: 'sawtooth', lp: [900, 260] }, arp: { type: 'triangle', lp: 1800, fm: [1.41, 0.5] }, rush: { type: 'sawtooth', lp: 1700 } },
  beat: 'iron',
};

/** The Power Supply: E with a sharp seventh, a machine that never takes a breath. */
const psu: Tune = {
  bpm: 164, key: 2, swing: 0, loud: 0.95,
  chords: [
    0, 0, 8, 8, 5, 5, 7, 7,
    0, 3, 5, 7, 0, 3, 8, 7,
    0, 0, 1, 1, 0, 0, 7, 7,
  ],
  minor: [0, 5],
  lead: [
    'm.m..m..p.p..o..', 'm.m..m..h.i.l.m.', 'p.p..p..u.t..p..', 'u-------t---p---',
    'r.r..r..u.u..t..', 'r.r..r..m.o.p.r.', 't.t..t..x.x..t..', 't---x---o---l---',
    'm.p.t.p.y.t.p.m.', 'p.t.w.t.p.k.h.k.', 'r.u.y.u.r.m.i.m.', 't.x.t.o.l.o.l.h.',
    'm.p.t.p.y.t.p.m.', 'p.t.w.t.p.k.p.t.', 'u.y.u.p.m.p.m.i.', 'l-o-t-x-t-o-l-h-',
    '', '', '', '',
    'm-------------l-', 'm-----------p---', 'o-----------l---', 'h---l---o---x---',
  ],
  bass: ['0.000.000.000.78', '0808080808080878', '0...0...0...0...', '0000000000000000'],
  kick: ['x...x...x...x...', 'x...x...x...x.x.', 'x...............', 'x...x...x.x.xxxx'],
  snare: ['....x.......x...', '....x..x....x...', '................', '....x.......x.x.'],
  hat: ['..x...x...x...x.', '..x...x...x...xx', '..x...x...x...x.', 'x.x.x.x.x.x.x.x.'],
  rush: '0787078707870787',
  voices: { lead: { type: 'square', lp: 2400 }, bass: { type: 'square', lp: [1000, 300] }, arp: { type: 'square', lp: 1900 }, rush: { type: 'square', lp: 2600 } },
  beat: 'spark',
};

export const TUNES: Record<StageId, Tune> = { board, cloud, scrap, psu };
