// What Firewall brings: square embers, brick joints that light up in the air, hot bricks, and the fire behind its doors.

import type { Shot } from '@/lib/games/fight';
import { picture, type Ctx } from '../../threadline/kit';
import { drawBeam, type BeamLook, type BeamPen } from './beams';
import { FLOOR, type Around, type Fx } from './fx';
import { b, brick, crash, crush, gate, heat, noise, over, rise, slab, under, wall } from './fx-firewall-walls';
import { kept, ripple, shape, stamp } from './pics';
import { bit, burst, rnd, rock } from './show';


/** Embers that climb in columns, and behind it a piece of wall made only of its joints. */
function aura(g: Ctx, a: Around, front: boolean): void {
  const { x, y, power: p, calm } = a;
  const t = calm ? 9 : a.t;
  const k = heat(a.sprite.twin);
  if (!front) {
    // The joints light up in courses, from the floor to as high as it is strong, one course after the other.
    const rows = 2 + p * 2;
    const lit = (t / 7) % (rows + 4);
    for (let r = 0; r < rows; r++) {
      const far = Math.abs(lit - r);
      if (!calm && far > 2.6 && p < 4) continue;
      const c = far < 1 ? a.glow[1] : far < 2 ? k.main : k.ember;
      const half = 42 - Math.abs(r - rows * 0.4) * 2.6;
      const top = y - 6 - r * 10;
      b(g, x - half, top, half * 2, 1, c);
      for (let i = -2; i <= 2; i++) {
        const at = (i + (r % 2) * 0.5) * 18;
        if (Math.abs(at) < half) b(g, x + at, top - 10, 1, 10, c);
      }
    }
  }
  const n = 4 + p * 4;
  for (let i = 0; i < n; i++) {
    if ((i % 3 === 0) !== front) continue;
    const high = 54 + p * 14;
    const u = ((t * (1.1 + noise(i) * 1.1) + noise(i + 9) * high) % high) / high;
    const s = Math.round((1 - u) * (3 + (i % 3) + p * 0.6)) + 1;
    const side = (noise(i + 30) - 0.5) * (front ? 84 : 72);
    // They step aside as they climb, never glide.
    const step = Math.round(Math.sin(i * 3 + Math.floor(u * 7) * 1.7) * 3) * 2;
    const [ex, ey] = [x + side + step, y - u * high - 2];
    b(g, ex - s / 2 - 1, ey - s - 1, s + 2, s + 2, 'base');
    b(g, ex - s / 2, ey - s, s, s, u < 0.3 ? a.glow[1] : u < 0.65 ? k.main : k.ember);
  }
}

/** A brick straight out of the oven, turning over: four pictures. */
const hot = (twin: boolean) => kept(`fwbrick${twin}`, () => [0, 1, 2, 3].map((i) => picture(30, 30, (g) => {
  const k = heat(twin);
  const turn = (i / 4) * Math.PI;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const box = (w: number, h: number) => [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, y]) => [15 + x * c - y * s, 15 + x * s + y * c] as const);
  shape(g, box(12.4, 8.4), 'base');
  shape(g, box(10.6, 6.6), k.edge);
  shape(g, box(9.8, 5.8), k.main);
  shape(g, box(7.4, 3.6), k.bright);
  shape(g, box(4, 1.6), 'white');
})));

const flying = (g: Ctx, s: Shot, x: number, y: number, a: Around) => {
  const k = heat(a.sprite.twin);
  if (!a.calm) for (let i = 1; i < 5; i++) {
    const q = 7 - i;
    b(g, x - s.vx * i * 2 - q / 2, y + s.vy * i * 2 - q / 2 + (i % 2 ? 2 : -3), q, q, i < 3 ? k.main : k.edge);
  }
  stamp(g, hot(a.sprite.twin)[a.calm ? 0 : (s.t >> 2) & 3], x, y, s.face);
};

/** What a brick leaves on the floor: low heaps of coals that jump a little. */
function embers(g: Ctx, s: Shot, x: number, _y: number, a: Around): void {
  const k = heat(a.sprite.twin);
  const floor = FLOOR + a.v.up;
  const left = Math.min(1, (64 - s.t) / 16);
  for (let i = 0; i < 11; i++) {
    const u = (i - 5) / 5;
    const tall = (14 - Math.abs(u) * 8) * left * (a.calm ? 0.7 : 0.55 + 0.45 * noise(i * 3 + (s.t >> 2)));
    const px = x + u * 22;
    b(g, px - 3, floor - tall - 1, 6, tall + 3, 'base');
    b(g, px - 2, floor - tall, 4, tall, k.main);
    b(g, px - 2, floor - tall * 0.5, 4, tall * 0.5, k.bright);
    b(g, px - 3, floor, 6, 2, i % 2 ? k.brick : k.dark);
  }
}

/** A course of the Blocklist: a low wall that comes up in jerks, stands with fire in its joints, and sinks. */
function course(g: Ctx, s: Shot, x: number, _y: number, a: Around): void {
  const k = heat(a.sprite.twin);
  const floor = FLOOR + a.v.up;
  const up = Math.min(1, (s.t + 1) / 6) * Math.min(1, (84 - s.t) / 12);
  const h = 46 * up;
  b(g, x - 14, floor - h - 2, 28, h + 4, 'base');
  b(g, x - 13, floor - h, 26, h, k.main);
  for (let r = 0; r * 9 < h; r++) {
    const [y, tall] = [floor - h + r * 9, Math.min(8, h - r * 9)];
    for (const [from, w] of r % 2 ? [[-13, 7], [-5, 11], [7, 6]] : [[-13, 12], [0, 13]]) b(g, x + from, y, w, tall, noise(r * 5 + from) > 0.6 ? k.lit : k.brick);
  }
  for (let i = 0; i < 4 && !a.calm; i++) b(g, x - 11 + i * 7, floor - h - 4 - noise(i + (s.t >> 2)) * 9, 3, 4, i % 2 ? k.bright : k.main);
}

/** A pillar out of the floor, in blocks that stand on each other. */
function pillar(g: Ctx, s: Shot, x: number, _y: number, a: Around): void {
  const k = heat(a.sprite.twin);
  const floor = FLOOR + a.v.up;
  const tall = a.calm ? 40 : 84 * Math.min(1, (s.t + 2) / 5);
  for (const [w, c] of [[40, 'base'], [36, k.edge], [30, k.main], [20, k.bright], [9, 'white']] as const) {
    for (let i = 0; i * 10 < tall; i++) {
      const ww = w * (1 - (i * 10) / (tall * 1.5)) * (a.calm ? 1 : 0.8 + noise(i * 7 + (s.t >> 1) * 3) * 0.4);
      b(g, x - ww / 2 + (a.calm ? 0 : (noise(i + (s.t >> 1)) - 0.5) * 6), floor - (i + 1) * 10 - (c === 'base' ? 1 : 0), ww, c === 'base' ? 12 : 10, c);
    }
  }
}

/** Total Lockdown first draws the outline: a square of light on the floor, and bars out of it. */
function cage(g: Ctx, s: Shot, x: number, _y: number, a: Around): void {
  const k = heat(a.sprite.twin);
  const floor = FLOOR + a.v.up;
  const up = 118 * Math.max(0, Math.min(1, (s.t - 4) / 5));
  const wide = 50 * Math.min(1, s.t / 5);
  b(g, x - wide, floor - 1, wide * 2, 4, k.main);
  b(g, x - wide + 4, floor, wide * 2 - 8, 2, 'white');
  for (let i = -3; i <= 3 && up > 0; i++) {
    b(g, x + i * 15 - 3, floor - up, 6, up, 'base');
    b(g, x + i * 15 - 2, floor - up + 1, 4, up, 'firewallIron');
    b(g, x + i * 15 - 2, floor - up + 1, 1, up, k.bright);
  }
  if (up > 60) for (const y of [30, 86]) brick(g, x - 50, floor - y, 100, 5, k, true);
}

/** The fire behind the doors: a coarse outline that jumps from block to block, and lumps of it on the way. */
const flow = (coarse: number, fast: number, colours?: BeamLook['colours']): BeamLook => ({
  colours,
  grain: coarse, muzzle: 'box', head: 'flat', fill: [0.8, 0.5, 0.22],
  shape: (u, t) => 0.74 + noise(Math.floor((u - t * fast) / coarse)) * 0.36,
  pattern: (p: BeamPen) => {
    const k = heat(p.a.sprite.twin);
    for (let i = 0; i < 16; i++) {
      const s = 5 + Math.floor(noise(i) * 3) * 3;
      const u = ((p.t * (fast + noise(i + 7) * 4) + noise(i + 20) * 400) % (p.n + 20)) - 10;
      const v = (noise(i + 40) * 1.7 - 0.85) * p.h;
      p.box(u, v - s / 2, s, s, i % 3 ? k.bright : k.edge);
      // Loose ones that have left the stream.
      if (i % 4 === 0) p.box(u, (i % 8 ? 1 : -1) * p.h * 1.25, s * 0.6, s * 0.6, k.main);
    }
  },
});
const PORT = flow(12, 7);
const BLAZE = flow(16, 9, ['red', 'hot', 'yellow', 'white']);


export const FIREWALL_FX: Fx = {
  glow: ['hot', 'yellow', 'hotDark'],
  formGlow: ['hot', 'white', 'red'],
  eyes: [9, 67],
  lit: [
    { firewallJoint: 'firewallEmber', firewallIronDark: 'firewallBrickDark' },
    { firewallJoint: 'yellow', firewallIronDark: 'firewallBrick', firewallEmber: 'hot', hot: 'yellow', yellow: 'white' },
  ],
  // The other one is laid in grey stone, and burns cold.
  twin: {
    firewallBrick: 'metal', firewallBrickLight: 'metalLight', firewallBrickDark: 'metalDark', firewallJoint: 'metalDeep', firewallCoal: 'steelDeep', firewallCoalLight: 'steelDark', firewallCoalDark: 'cobaltDark',
    firewallEmber: 'spidey', hot: 'cobaltPale', yellow: 'lavender', hotDark: 'cobaltDark', red: 'spidey', hoodDark: 'cloth', hoodMid: 'clothLight', seamDark: 'clothDark',
  },
  aura, rise, under, over,
  shots: {
    'firewall:brick': flying, 'firewall:low': flying, 'firewall:mid': flying, 'firewall:high': flying,
    'firewall:embers': embers, 'firewall:course': course, 'firewall:pillar': pillar, 'firewall:cage': cage, 'firewall:crush': (g, s, x, _y, a) => crush(g, x, a, s.t),
    'firewall:gate': (g, s, x, _y, a) => gate(g, x, a, s.t),
    'firewall:port': (g, s, x, y, a) => drawBeam(g, s, x, y, a, PORT),
    'firewall:blaze': (g, s, x, y, a) => drawBeam(g, s, x, y, a, BLAZE),
  },
  jobs: [() => hot(false), () => slab(false), () => wall(false, false), () => wall(false, true)],
  react: (s, w, e, f, calm) => {
    const k = heat(w.fighters[0].id === w.fighters[1].id && f.side === 1);
    if (e.type === 'armour' || e.type === 'catch') {
      // Iron: what hits it rings, and gets sparks for it.
      burst(s, ripple(e.type === 'catch' ? k.main : 'slate', 'white'), e.x, e.y, e.type === 'catch' ? 3 : 2);
      for (let i = 0; i < 12; i++) bit(s, e.x, e.y, f.face * rnd(4, 0.6), rnd(3, -1), 16 + rnd(12), 2 + (i % 2), 'white', k.main, 0.16, true);
      rock(s, e.type === 'catch' ? 4 : 2, calm);
    } else if (e.type === 'hit' && e.side === f.side && e.kind !== 'light') {
      const chips = e.kind === 'shot' || e.kind === 'beam' ? 3 : 7;
      for (let i = 0; i < chips; i++) bit(s, e.x + rnd(8, -8), e.y + rnd(8, -8), f.face * rnd(3.4, -0.8), rnd(4, 1), 26 + rnd(16), 3 + Math.floor(rnd(3)), k.lit, k.dark, 0.22, true);
    } else if (e.type === 'fizzle' && (e.shot === 'firewall:brick' || e.shot === 'firewall:low' || e.shot === 'firewall:mid' || e.shot === 'firewall:high')) {
      for (let i = 0; i < 9; i++) bit(s, e.x, 4, rnd(2.6, -2.6), rnd(3.4, 1), 22 + rnd(12), 2 + Math.floor(rnd(3)), k.bright, k.ember, 0.18, true);
    }
  },
  live: (s, w, f, calm) => {
    if (calm || w.stop > 0) return;
    const k = heat(w.fighters[0].id === w.fighters[1].id && f.side === 1);
    if (f.state === 'attack' && f.move === 'final' && f.t === 136 && f.touched === 'hit') crash(s, w.fighters[1 - f.side].x, calm);
    if (f.state === 'attack' && f.move === 'super' && f.t === 72 && f.touched === 'hit') crash(s, w.fighters[1 - f.side].x, calm, 34);
    if (f.state === 'attack' && f.move === 'super' && f.t > 12 && f.t < 24) rock(s, 1.6, calm);
    // The stovepipe: it is always a little on.
    const upright = f.state === 'idle' || f.state === 'walk' || f.state === 'block' || f.state === 'charge' || f.state === 'win';
    if (upright && s.t % (f.form || f.state === 'charge' ? 5 : 16) === 0) bit(s, f.x - f.face * 9 + rnd(2, -2), f.y + 90, -f.face * rnd(0.5, 0.1), rnd(0.9, 0.4), 30, 3, f.form ? k.bright : k.ember, 'silk', -0.01);
    // Under open doors in the air.
    if ((f.state === 'fly' || (f.state === 'attack' && f.move === 'airMix')) && s.t % 2 === 0) {
      for (const side of [-24, 27]) bit(s, f.x + f.face * side + rnd(4, -4), f.y + 22, rnd(0.7, -0.7) - f.vx * 0.3, -rnd(2.6, 1), 16, 2 + Math.floor(rnd(3)), k.bright, k.ember, 0.02);
    }
    if (f.state === 'dash' && f.form && s.t % 2 === 0) bit(s, f.x - f.face * 14, f.y + rnd(6), -f.face * rnd(2, 0.4), rnd(1.4, 0.2), 26, 4, k.bright, k.ember, 0.05, true);
  },
};
