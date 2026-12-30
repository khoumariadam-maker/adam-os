// Listens to the fight and decides what is played: one sound per event, sounds that last as long as a state or a beam
// does (sound-lasting.ts), and the music stepping back for the big moments. Knows nothing about muting or the browser
// (sound.ts does).

import { RULES, SHOTS, STEP, specFor, type FightEvent, type FighterId, type MoveId, type ShotKind, type Side, type World } from '@/lib/games/fight';
import { BAND } from './sound-band';
import * as big from './sound-big';
import * as cue from './sound-cues';
import * as hits from './sound-hits';
import { Kit, type Voice } from './sound-kit';
import { Lasting } from './sound-lasting';
import * as moves from './sound-moves';
import { Music } from './sound-music';
import * as shots from './sound-shots';

/** The last seconds of a form tick, this many steps apart, this many times. */
const FADE_STEP = 30;
const FADE_TICKS = 6;
/** The same sound again within this time adds nothing but noise. In seconds. */
const CROWD = 0.045;

export class Desk {
  readonly kit: Kit;
  readonly music: Music;
  private readonly lasting: Lasting;
  private world: World | null = null;
  private flash: World['flash'] = null;
  private second = 0;
  private hot = false;
  /** Of each side: the swing that is in the air, how often this move has let something go, and what is left of the form. */
  private swings: ({ voice: Voice; move: MoveId } | null)[] = [null, null];
  private volley = [0, 0];
  private fade = [0, 0];
  /** The last thing that came back to its owner's hand. */
  private back = 0;
  /** The last one that went off. */
  private off = 0;
  private heard = new Map<string, number>();

  constructor(ctx: BaseAudioContext) {
    this.kit = new Kit(ctx);
    this.music = new Music(this.kit);
    this.lasting = new Lasting(this.kit);
  }

  /** Once per step of the fight. */
  step(w: World) {
    const { kit } = this;
    if (this.world !== w) this.meet(w);
    // The camera follows the middle between the two, so that is the middle of the speakers.
    const mid = (w.fighters[0].x + w.fighters[1].x) / 2;
    const pan = (x: number) => (x - mid) / (RULES.MAX_GAP * 0.7);
    for (const e of w.events) this.event(e, w, pan);

    // The flash is over: what it was gathering for is let go.
    if (this.flash && !w.flash) {
      const f = w.fighters[this.flash.side];
      if (this.flash.kind === 'overclock') big.sweep(kit, pan(f.x));
      else big.go(kit, pan(f.x), BAND[f.id], this.flash.kind === 'final');
    }
    this.flash = w.flash;

    const live = w.phase === 'fight';
    for (const f of w.fighters) {
      // He was stopped, or does something else already: the rest of his swing never happens.
      const s = this.swings[f.side];
      if (s && (f.state !== 'attack' || f.move !== s.move)) {
        s.voice.kill(0.02);
        this.swings[f.side] = null;
      }
      const left = f.form && live ? Math.ceil((f.charge / RULES.CHARGE_MAX) * RULES.FORM_TIME / FADE_STEP) : 0;
      if (left > 0 && left <= FADE_TICKS && left < this.fade[f.side]) big.lastSeconds(kit, pan(f.x), BAND[f.id], left);
      this.fade[f.side] = left;
    }
    this.lasting.step(w, pan);
    for (const s of w.shots) {
      const who = BAND[w.fighters[s.owner].id];
      const spec = SHOTS[s.kind];
      if (s.back && s.gone === 'end' && s.id !== this.back) {
        this.back = s.id;
        shots.caughtAgain(kit, pan(s.x), who);
      }
      // What was only a mark goes off. Time can stand still on that very step, so each is remembered.
      if (!s.gone && spec?.delay === s.t && s.id > this.off && shots.pending(spec)) {
        this.off = s.id;
        if (this.fresh('due' + s.owner)) shots.due(kit, pan(s.x), who, spec, s.id);
      }
    }

    const left = Math.ceil(w.clock * STEP);
    if (live && !w.opts.noClock && left !== this.second && left > 0 && left <= 10) cue.tick(kit, left);
    this.second = left;
    this.hot = live && (w.fighters.some((f) => f.form) || (!w.opts.noClock && left <= 10));
  }

  /** A new match owes nothing to what the last one was left in, and brings its own music. */
  private meet(w: World) {
    this.world = w;
    this.flash = null;
    this.swings = [null, null];
    this.volley = [0, 0];
    this.fade = [0, 0];
    this.back = 0;
    this.off = 0;
    this.music.choose(w.opts.stage ?? 'board');
  }

  /** Several times a second, also while the fight stands still. */
  tend() {
    this.lasting.tend();
    this.kit.sweep();
    this.music.plan(this.hot);
  }

  ui(what: cue.UiCue) {
    if (what === 'start') this.music.rewind();
    if (what === 'won' || what === 'lost') this.music.duck(0.2, 2.2);
    const w = this.world;
    cue.ui(this.kit, what, what === 'won' && w && w.winner !== null ? BAND[w.fighters[w.winner].id] : null);
  }

  /** The fight stops (paused, over, or the window is gone): nothing of it goes on sounding. */
  rest() {
    this.music.stop();
    this.lasting.drop();
    this.kit.clear();
  }
  /** Mute. */
  hush() {
    this.music.stop();
    this.lasting.drop();
    this.kit.hush();
  }

  /** Is this the first of its kind for a moment? Rain, and a dozen shots that end at once, are one sound and not twelve. */
  private fresh(what: string) {
    const t = this.kit.ctx.currentTime;
    if (t - (this.heard.get(what) ?? -1) < CROWD) return false;
    this.heard.set(what, t);
    return true;
  }

  private shoot(e: { side: Side; shot: ShotKind; x: number }, w: World, x: number) {
    const f = w.fighters[e.side];
    const n = this.volley[e.side]++;
    // What comes out of a move sounds like that move; what bursts later sounds like what it is.
    const mine = f.move && specFor(f.id, f.form, f.move).spawn?.some((s) => s.shot === e.shot) ? f.move : null;
    if (!this.fresh(`shoot${e.side}${mine ?? e.shot}`)) return;
    const spec = SHOTS[e.shot];
    shots.shoot(this.kit, x, BAND[f.id], { kind: e.shot, sort: spec?.sort ?? 'bolt', move: mine, n, big: spec?.hit.kind === 'super', form: f.form, waits: shots.pending(spec) });
  }

  private event(e: FightEvent, w: World, pan: (x: number) => number) {
    const { kit, music } = this;
    const who = (side: Side) => BAND[w.fighters[side].id];
    const at = (side: Side) => pan(w.fighters[side].x);
    switch (e.type) {
      case 'round': cue.round(kit, e.sudden || e.round >= RULES.MAX_ROUNDS); break;
      case 'fight': cue.fight(kit); break;
      case 'jump': moves.jump(kit, pan(e.x), who(e.side)); break;
      case 'land': moves.land(kit, pan(e.x), who(e.side)); break;
      case 'dash': case 'backdash': case 'airdash': {
        const f = w.fighters[e.side];
        moves.dash(kit, pan(e.x), who(e.side), e.type, f.id === 'null');
        break;
      }
      case 'fly': moves.lift(kit, pan(e.x), who(e.side)); break;
      case 'warp': moves.warp(kit, pan(e.fromX), pan(e.x)); break;
      case 'chase': moves.chase(kit, pan(e.fromX), pan(e.x), who(e.side)); break;
      case 'escape': moves.escape(kit, pan(e.fromX), pan(e.x), who(e.side)); music.duck(0.5, 0.25); break;
      case 'swing': {
        this.volley[e.side] = 0;
        // A super has its flash.
        if (e.move === 'super' || e.move === 'final') break;
        const f = w.fighters[e.side];
        this.swings[e.side]?.voice.kill(0.02);
        const spec = specFor(f.id, f.form, e.move);
        this.swings[e.side] = { voice: moves.swing(kit, pan(e.x), who(e.side), spec, f.form), move: e.move };
        // A special that lets nothing go (a dash, a raised hand) is heard as it begins.
        if (e.move === 'special' && !spec.spawn?.length) shots.shoot(kit, pan(e.x), who(e.side), { kind: `${f.id}:special`, sort: 'trap', move: 'special', n: 0, big: false, form: f.form, waits: false });
        break;
      }
      case 'hit': {
        if (!this.fresh('hit' + e.side + e.kind)) break;
        const owner = (e.shot ? e.shot.split(':')[0] : w.fighters[e.side].id) as FighterId;
        hits.hit(kit, pan(e.x), BAND[owner] ?? who(e.side), { kind: e.kind, damage: e.damage, combo: e.combo, hot: w.fighters[e.side].form, sort: (e.shot && SHOTS[e.shot]?.sort) || null });
        if (e.kind === 'blast') music.duck(0.5, 0.3);
        break;
      }
      case 'block': if (this.fresh('block' + e.side)) hits.block(kit, pan(e.x), e.kind); break;
      case 'perfect': hits.perfect(kit, pan(e.x)); break;
      case 'guardbreak': hits.guardbreak(kit, pan(e.x)); music.duck(0.5, 0.4); break;
      case 'armour': if (this.fresh('armour' + e.side)) hits.armour(kit, pan(e.x), who(e.side)); break;
      case 'catch': hits.caught(kit, pan(e.x), who(e.side)); music.duck(0.4, 0.3); break;
      case 'bounce': hits.bounce(kit, pan(e.x), e.hard); if (e.hard) music.duck(0.5, 0.3); break;
      case 'wall': {
        const falls = e.level >= RULES.WALL_LEVELS;
        hits.wall(kit, pan(e.x), e.level, w.opts.stage ?? 'board');
        music.duck(falls ? 0.12 : 0.5, falls ? 1.1 : 0.3);
        break;
      }
      case 'shoot': this.shoot(e, w, pan(e.x)); break;
      case 'clash': if (this.fresh('clash')) shots.clash(kit, pan(e.x)); break;
      case 'fizzle': {
        const spec = SHOTS[e.shot];
        // Something huge that came down on the floor instead of on him.
        if (spec?.sort === 'rain' && spec.hit.kind === 'super' && spec.w > 60) hits.bounce(kit, pan(e.x), true);
        else if (this.fresh('fizzle')) shots.fizzle(kit, pan(e.x), BAND[e.shot.split(':')[0] as FighterId] ?? BAND.adam);
        break;
      }
      case 'struggle': big.lock(kit, pan(e.x)); music.duck(0.35, 1); break;
      case 'mash': {
        const lead = w.struggle?.lead ?? 0;
        if (this.fresh('mash' + e.side)) big.push(kit, at(e.side), who(e.side), e.side === 0 ? lead : -lead);
        music.duck(0.35, 0.8);
        break;
      }
      case 'struggleEnd': big.unlock(kit, pan(e.x), e.winner === null ? null : who(e.winner)); music.duck(0.15, 0.9); break;
      case 'full': big.full(kit, at(e.side), who(e.side)); break;
      case 'empty': big.empty(kit, at(e.side)); break;
      case 'overclock':
        big.rise(kit, pan(e.x), who(e.side), this.fresh('rise'));
        music.duck(0.04, RULES.OVERCLOCK_BURST * STEP + 0.3);
        break;
      case 'form':
        big.form(kit, pan(e.x), who(e.side));
        if (this.fresh('wave')) big.wave(kit, pan(e.x));
        break;
      case 'cooldown': big.cooldown(kit, at(e.side), who(e.side)); break;
      case 'super': big.flash(kit, pan(e.x), who(e.side), RULES.SUPER_FREEZE * STEP, false); music.duck(0.15, 1.8); break;
      case 'final': big.flash(kit, pan(e.x), who(e.side), RULES.FINAL_FREEZE * STEP, true); music.duck(0.08, 2.6); break;
      case 'ko': big.ko(kit, pan(e.x)); music.duck(0.1, 2.2); break;
      case 'timeup': cue.timeup(kit); music.duck(0.2, 1.4); break;
      case 'roundEnd': big.roundWon(kit, e.winner === null ? 0 : at(e.winner), e.winner === null ? null : who(e.winner)); music.duck(0.4, 0.9); break;
      // 'charge' is heard as a hum; 'combo' was already heard hit by hit; the match's end is playUi's.
    }
  }
}
