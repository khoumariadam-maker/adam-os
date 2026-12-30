// The sounds that last: charging, flying, the form, a beam for as long as it hangs on its owner, two beams that push.
// Each follows something in the fight, and all of them stop when nobody tells them about the fight any more.

import { RULES, SHOTS, type World } from '@/lib/games/fight';
import { BAND } from './sound-band';
import { roar, type Roar } from './sound-big';
import type { Kit } from './sound-kit';
import { drone, type Hum } from './sound-tools';

/** Steps nobody told us about in this long (paused, or the window is gone): everything stops. In seconds. */
const STALE = 0.15;

export class Lasting {
  private hums = new Map<string, Hum>();
  private told = new Set<string>();
  private struggle: Roar | null = null;
  private last = 0;

  constructor(private readonly kit: Kit) {}

  step(w: World, pan: (x: number) => number) {
    const { kit } = this;
    this.last = kit.ctx.currentTime;
    this.told.clear();
    const live = w.phase === 'fight';
    // Nothing hums during the power-up scene, or the silence before its blow would not be one.
    if (live && w.flash?.kind !== 'overclock') {
      for (const f of w.fighters) {
        const own = BAND[f.id];
        const x = pan(f.x);
        const meter = f.charge / RULES.CHARGE_MAX;
        // Full, and still holding: it climbs over the top.
        if (f.state === 'charge') this.hum(`charge${f.side}`, () => drone(kit, x, own.charge), f.form ? 1 : meter * 0.8 + (f.overHold / RULES.OVERCLOCK_HOLD) * 0.2, w, x);
        if (f.state === 'fly') this.hum(`fly${f.side}`, () => drone(kit, x, own.fly, 1, 0.2), Math.hypot(f.vx, f.vy) / 4, w, x);
        if (f.form && !w.flash) this.hum(`form${f.side}`, () => drone(kit, x, own.form, 1, 0.4), meter, w, x);
      }
    }
    for (const s of w.shots) {
      const spec = SHOTS[s.kind];
      if (s.gone || !spec?.attached || spec.sort !== 'beam') continue;
      const own = BAND[w.fighters[s.owner].id];
      const x = pan(s.x + (s.face * s.w) / 2);
      // A super's beam is an octave lower and louder than the everyday one; in his form it sings higher.
      const deep = spec.hit.kind === 'super';
      const up = w.fighters[s.owner].form && !deep ? 1.26 : deep ? 0.5 : 1;
      const made = up === 1 ? own.beam : { ...own.beam, tone: { ...own.beam.tone, f: own.beam.tone.f * up } };
      if (w.flash?.kind !== 'overclock') this.hum(`beam${s.id}`, () => drone(kit, x, made, deep ? 1.25 : 1, 0.05), Math.min(1, s.t / 50), w, x);
      // While two of them push, the roar between them is what counts.
      if (w.time % 6 === 0) this.hums.get(`beam${s.id}`)?.voice.level.gain.setTargetAtTime(w.struggle ? 0.4 : 1, kit.ctx.currentTime, 0.05);
    }
    this.hums.forEach((h, name) => {
      if (this.told.has(name)) return;
      h.voice.kill(name.startsWith('beam') ? 0.05 : 0.03);
      this.hums.delete(name);
    });

    if (w.struggle && !w.flash) {
      this.struggle ??= roar(kit);
      if (w.time % 3 === 0) this.struggle.set(w.struggle.t / RULES.STRUGGLE_TIME, w.struggle.lead);
    } else if (this.struggle) {
      this.struggle.voice.kill(0.03);
      this.struggle = null;
    }
  }

  /** Several times a second. */
  tend() {
    if (this.kit.ctx.currentTime - this.last > STALE) this.drop();
  }

  /** Ends them all. A fight that is still going starts them again at its next step. */
  drop() {
    this.hums.forEach((h) => h.voice.kill(0.03));
    this.hums.clear();
    this.struggle?.voice.kill(0.03);
    this.struggle = null;
  }

  private hum(name: string, make: () => Hum, level: number, w: World, x: number) {
    this.told.add(name);
    const had = this.hums.get(name);
    const h = had ?? make();
    if (!had) this.hums.set(name, h);
    if (had && w.time % 6) return;
    h.set(level);
    h.voice.glide(x, 0, 0.1);
  }
}
