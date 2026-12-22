// How a bot plays Threadline: enough sense to swing, and to get out of the way of what it can see.
import { aim, BODY, jabOut, swingAngle, VIEW, warning, type Boss, type World } from '../../src/lib/games/threadline';

/** Hold when dropping, let go once past the anchor and rising. */
export const wantsThread = (w: World) => {
  const a = w.rope ? null : aim(w);
  return w.rope ? !(swingAngle(w) > 0.5 && w.vy < 0) : !!a && !a.hot && (w.vy > 30 || w.y > 200);
};

/** Heights that are not safe a moment from now: strikes that are announced, a dive, and what is flying at him. */
const danger = (w: World, b: Boss): Array<[number, number]> => {
  const seen = -warning(w, b) + 0.25;
  const out: Array<[number, number]> = b.jabs.filter((j) => j.t > seen && jabOut(j) < 1).map((j) => [j.y, BODY + 8]);
  if (b.dive && b.dive.t > seen) out.push([b.dive.y, BODY + 20]);
  for (const p of b.thrown) {
    if (p.wrapped) continue;
    const t = (p.x - w.x) / ((p.rides ? 0 : w.vx) - p.vx);
    if (t > -0.1 && t < 0.55) out.push([p.y + p.vy * t + 0.5 * p.g * t * t, BODY + 9]);
  }
  return out;
};
/** Up, down, or stay: toward the nearest height nothing is coming at. */
export const flee = (w: World, b: Boss): -1 | 0 | 1 => {
  const bad = danger(w, b);
  const y = w.y + w.vy * 0.15;
  const free = (at: number) => at > 60 && at < VIEW.h - 35 && bad.every(([h, r]) => Math.abs(h - at) > r + 12);
  if (!bad.length || free(y)) return 0;
  for (let d = 8; d < 260; d += 8) {
    if (free(y - d)) return -1;
    if (free(y + d)) return 1;
  }
  return 0;
};

