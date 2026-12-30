// What Pixel Spider holds: thread, a parcel on a thread, a ball of thread round his fist, and small browser windows.

import { FOOT_X, FOOT_Y, type Cel, type Pt } from './cel';
import { along, placer } from './limbs';
import type { Joints, Pose } from './pose';

/** The codes of `prop` in his poses. From BALL on it is a ball of thread round the near fist, `prop - BALL` px thick. */
export const PROP = { none: 0, thread: 1, flail: 2, lasso: 3, yoyo: 4, board: 5, tab: 6, taut: 7, wreck: 8, rope: 9, reins: 10, ball: 20 } as const;

/** A parcel, tied up. */
function parcel(c: Cel, at: Pt, turn: number, size = 7): void {
  const q = placer(at, turn, 1);
  c.poly([q(-size, size), q(size, size), q(size, -size), q(-size, -size)], 'white');
  c.poly([q(size - 3, size), q(size, size), q(size, -size), q(size - 3, -size)], 'lavender', true);
  c.poly([q(-size, 3 - size), q(size, 3 - size), q(size, -size), q(-size, -size)], 'lavender', true);
  c.line(q(-size, 0), q(size, 0), 'spidey', true, 2);
  c.line(q(0, size), q(0, -size), 'spidey', true, 2);
  c.stamp('base');
}

/** A browser window, seen flat. `turn` tilts it. */
function pane(c: Cel, at: Pt, turn: number, face: 1 | -1, w: number, h: number): void {
  const q = placer(at, turn, face);
  const quad = (x0: number, y0: number, x1: number, y1: number): Pt[] => [q(x0, y0), q(x1, y0), q(x1, y1), q(x0, y1)];
  c.poly(quad(-w, h, w, -h), 'lavender');
  c.poly(quad(-w + 2, h - 6, w - 2, -h + 2), 'white', true);
  c.poly(quad(-w, h, w, h - 5), 'spidey', true);
  for (const [i, s] of (['red', 'yellow', 'green'] as const).map((x, k) => [k, x] as const)) c.dot(q(-w + 3 + i * 4, h - 1.6), s, true, 2, 2);
  if (h > 9) for (const [y, k] of [[h - 10, 0.5], [h - 14, 0.1], [h - 18, 0.36]]) if (y > -h + 3) c.line(q(-w + 5, y), q(w * k, y), 'cobaltPale', true, 2);
  c.stamp('base');
}

/** Three strands side by side. */
function strand(c: Cel, a: Pt, b: Pt, thick = false): void {
  c.smear('over', () => {
    c.line(a, b, 'cobaltPale', false, thick ? 5 : 3);
    c.line([a[0], a[1] + 1], [b[0], b[1] + 1], thick ? 'lavender' : 'white', false, thick ? 3 : 1);
    if (thick) c.line([a[0], a[1] + 2], [b[0], b[1] + 2], 'white', false);
  });
}

/** Before the body: what is behind him. */
export function propsBehind(c: Cel, j: Joints, p: Pose): void {
  if (p.prop !== PROP.rope) return;
  // The rope of the beam comes off a pile behind him, through the hand that feeds it and over his back to the other one.
  const pile = j.body(-52, 5);
  for (const [k, w] of [[0, 13], [-5, 10], [-9, 6]]) {
    c.oval(pile[0], pile[1] + k, w, 3.8, 'cobaltPale');
    c.oval(pile[0], pile[1] + k - 1, w - 2, 2, 'lavender');
    c.stamp('base');
  }
  const run: Pt[] = [[pile[0], pile[1] - 9], [(pile[0] + j.fHand[0]) / 2 - j.face * 4, (pile[1] + j.fHand[1]) / 2 + 4], j.fHand, j.chest(-9, 22), j.nSho];
  for (const [w, s] of [[3.6, 'cobaltPale'], [2, 'lavender'], [0.8, 'white']] as const) for (let i = 1; i < run.length; i++) c.bone(run[i - 1], run[i], w, w, s);
  c.stamp('base');
}

export function props(c: Cel, j: Joints, p: Pose, tick: number): void {
  const f = j.face;
  const near = placer(j.nHand, along(j.nElb, j.nHand, f), f);
  const far = placer(j.fHand, along(j.fElb, j.fHand, f), f);
  const at = (x: number, y: number) => j.body(x, y);
  switch (p.prop) {
    case PROP.thread: return strand(c, j.nHand, j.fHand);
    case PROP.flail: {
      const end = near(30, 0);
      strand(c, near(4, 0), end);
      return parcel(c, end, along(j.nElb, j.nHand, f) + 0.5, 8);
    }
    case PROP.lasso: {
      // Low over the floor, with a loop at the end.
      strand(c, near(4, 0), at(52, 5));
      return c.smear('over', () => {
        c.oval(...at(60, 5), 10, 3.4, 'cobaltPale');
        c.oval(...at(60, 5), 7.4, 1.8, 'base');
      });
    }
    case PROP.yoyo: {
      const down = 8 + Math.abs(Math.sin((tick / 20) * Math.PI * 2)) * 22;
      const hand = far(5, -2);
      const end: Pt = [hand[0], hand[1] + down];
      strand(c, hand, end);
      return parcel(c, end, tick * 0.5, 5.4);
    }
    case PROP.board: {
      // It lies under both soles.
      const [a, b] = [j.nFoot, j.fFoot];
      const turn = Math.atan2((b[1] - a[1]) * f, (b[0] - a[0]) * f) * f;
      const mid: Pt = [(a[0] + b[0]) / 2 + f * 2, (a[1] + b[1]) / 2 + 9];
      const q = placer(mid, turn, f);
      c.poly([q(-27, 3), q(25, 3), q(30, 6), q(27, -1), q(23, -4), q(-25, -4)], 'spidey');
      c.poly([q(-27, 1), q(27, 1), q(23, -4), q(-25, -4)], 'lavender', true);
      c.poly([q(-24, 0), q(22, 0), q(20, -2), q(-23, -2)], 'white', true);
      ([['red', -22], ['yellow', -18], ['green', -14]] as const).forEach(([s, x]) => c.dot(q(x, 3), s, true, 2, 2));
      return c.stamp('base');
    }
    case PROP.tab: {
      const kick = placer(j.nFoot, j.nToe, f);
      return pane(c, kick(8, -13), j.nToe + f * 1.3, f, 15, 12);
    }
    case PROP.taut: return strand(c, near(4, 0), at(58, 47));
    case PROP.wreck: {
      // His form swings a whole window.
      const end = near(26, 0);
      strand(c, near(4, 0), end);
      return pane(c, end, along(j.nElb, j.nHand, f) + f * 0.35, f, 21, 15);
    }
    case PROP.reins: {
      // Up and out of the picture: he has the whole site on two threads.
      strand(c, near(3, 0), at(46, 120));
      return strand(c, far(3, 0), at(64, 112));
    }
    default: if (p.prop > PROP.ball) ball(c, near(p.prop - PROP.ball - 2, 0), p.prop - PROP.ball, tick);
  }
}

/** Thread wound round and round the fist until there is no fist left. */
function ball(c: Cel, at: Pt, r: number, tick: number): void {
  c.oval(...at, r, r, 'lavender');
  c.shade({ mid: 'lavender', light: 'white', dark: 'cobaltPale', line: 'base' }, Math.max(2, Math.round(r / 3)), 2);
  // Two lots of windings, crossing.
  for (const [a, n, s] of [[tick * 0.4 + 0.5, 4, 'cobaltPale'], [tick * 0.4 + 1.9, 3, 'spidey']] as const) {
    const [x, y] = [Math.cos(a), Math.sin(a)];
    for (let i = 0; i < n; i++) {
      const off = ((i + 0.5) / n - 0.5) * r * (n === 4 ? 1.7 : 0.9);
      c.line([at[0] - x * r - y * off, at[1] - y * r + x * off], [at[0] + x * r - y * off, at[1] + y * r + x * off], s, true);
    }
  }
  c.stamp('base');
}

/** For the cape: keeps a point inside the cell and above the floor. */
export const inCell = ([x, y]: Pt): Pt => [Math.max(4, Math.min(FOOT_X * 2 - 4, x)), Math.max(4, Math.min(FOOT_Y - 2, y))];
