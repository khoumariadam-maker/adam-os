// Listens to the fight and decides what is played: one sound per event, hums that follow a fighter's state,
// and the music stepping back for the big moments. Knows nothing about muting or the browser (sound.ts does).

import { RULES, STEP, type FightEvent, type Side, type World } from '@/lib/games/fight';
import * as cue from './sound-cues';
import { Kit } from './sound-kit';
import { Music } from './sound-music';

/** Steps nobody told us about in this long (paused, or the window is gone): the hums stop. In seconds. */
const STALE = 0.15;

export class Desk {
  readonly kit: Kit;
  readonly music: Music;
  private hums: { charge: cue.Hum | null; over: cue.Hum | null }[] = [{ charge: null, over: null }, { charge: null, over: null }];
  private world: World | null = null;
  private flash: World['flash'] = null;
  private second = 0;
  private lastStep = 0;
  private hot = false;

  constructor(ctx: BaseAudioContext) {
    this.kit = new Kit(ctx);
    this.music = new Music(this.kit);
  }

  /** Once per step of the fight. */
  step(w: World) {
    const { kit } = this;
    this.lastStep = kit.ctx.currentTime;
    // A new match owes nothing to a flash the last one was left in.
    if (this.world !== w) this.flash = null;
    this.world = w;
    // The camera follows the middle between the two, so that is the middle of the speakers.
    const mid = (w.fighters[0].x + w.fighters[1].x) / 2;
    const pan = (x: number) => (x - mid) / (RULES.MAX_GAP * 0.7);
    for (const e of w.events) this.event(e, w, pan);

    // The flash is over: what it was gathering for is let go.
    if (this.flash && !w.flash) {
      const f = w.fighters[this.flash.side];
      if (this.flash.kind === 'super') cue.superGo(kit, pan(f.x), f.id);
      else cue.overclockBurst(kit, pan(f.x));
    }
    this.flash = w.flash;

    const live = w.phase === 'fight';
    for (const side of [0, 1] as Side[]) {
      const f = w.fighters[side];
      const h = this.hums[side];
      h.charge = this.hum(h.charge, live && f.state === 'charge', () => cue.chargeHum(kit, pan(f.x)), f.charge / RULES.CHARGE_MAX, w.time);
      h.over = this.hum(h.over, live && f.over > 0 && !w.flash, () => cue.overHum(kit, pan(f.x)), f.over / RULES.OVERCLOCK_TIME, w.time);
    }

    const left = Math.ceil(w.clock * STEP);
    if (live && !w.opts.noClock && left !== this.second && left > 0 && left <= 10) cue.tick(kit, left);
    this.second = left;
    this.hot = live && (w.fighters.some((f) => f.over > 0) || (!w.opts.noClock && left <= 10));
  }

  /** Several times a second, also while the fight stands still. */
  tend() {
    if (this.kit.ctx.currentTime - this.lastStep > STALE) this.dropHums();
    this.kit.sweep();
    this.music.plan(this.hot);
  }

  hush() {
    this.kit.hush();
    this.music.stop();
    this.dropHums();
  }

  /** Ends the sounds that last. A fight that is still going starts them again at its next step. */
  dropHums() {
    for (const h of this.hums) {
      h.charge?.voice.kill(0.03);
      h.over?.voice.kill(0.03);
      h.charge = h.over = null;
    }
  }

  private hum(now: cue.Hum | null, on: boolean, make: () => cue.Hum, level: number, time: number): cue.Hum | null {
    if (!on) {
      now?.voice.kill(0.03);
      return null;
    }
    const h = now ?? make();
    if (!now || time % 6 === 0) h.set(level);
    return h;
  }

  private event(e: FightEvent, w: World, pan: (x: number) => number) {
    const { kit, music } = this;
    switch (e.type) {
      case 'round': cue.round(kit, e.sudden || e.round >= RULES.MAX_ROUNDS); break;
      case 'fight': cue.fight(kit); break;
      case 'jump': cue.jump(kit, pan(e.x)); break;
      case 'land': cue.land(kit, pan(e.x)); break;
      case 'dash': case 'backdash': case 'airdash': cue.dash(kit, pan(e.x), e.type, w.fighters[e.side].id === 'null'); break;
      case 'swing': if (e.move !== 'super') cue.swing(kit, pan(e.x), e.move); break;
      case 'hit': cue.hit(kit, pan(e.x), e.kind, e.combo, e.shot, w.fighters[e.side].over > 0); break;
      case 'block': cue.block(kit, pan(e.x), e.kind); break;
      case 'perfect': cue.perfect(kit, pan(e.x)); break;
      case 'guardbreak': cue.guardbreak(kit, pan(e.x)); music.duck(0.5, 0.4); break;
      case 'bounce': cue.bounce(kit, pan(e.x)); break;
      case 'shoot': cue.shoot(kit, pan(e.x), e.shot); break;
      case 'clash': cue.clash(kit, pan(e.x)); break;
      case 'fizzle': cue.fizzle(kit, pan(e.x)); break;
      case 'warp': cue.warp(kit, pan(e.fromX), pan(e.x)); break;
      case 'full': cue.full(kit, pan(w.fighters[e.side].x)); break;
      case 'empty': cue.empty(kit, pan(w.fighters[e.side].x)); break;
      case 'overclock': cue.overclockRise(kit, pan(e.x), RULES.OVERCLOCK_BURST * STEP); music.duck(0.15, 1.9); break;
      case 'cooldown': cue.cooldown(kit, pan(w.fighters[e.side].x)); break;
      case 'super': cue.superFlash(kit, pan(e.x), w.fighters[e.side].id, RULES.SUPER_FREEZE * STEP); music.duck(0.15, 1.8); break;
      case 'ko': cue.ko(kit, pan(e.x)); music.duck(0.1, 2.2); break;
      case 'timeup': cue.timeup(kit); music.duck(0.2, 1.4); break;
      case 'roundEnd': cue.roundWon(kit, e.winner === null); break;
      // 'charge' is heard as a hum; 'combo' was already heard hit by hit; the match's end is playUi's.
    }
  }
}
