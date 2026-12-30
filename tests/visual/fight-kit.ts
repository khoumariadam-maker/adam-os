import { expect, type CDPSession, type Page } from '@playwright/test';
import { RULES, type Button, type FightEvent, type Fighter, type MoveId, type Pad, type Side, type World } from '../../src/lib/games/fight/types';

// What the tests of Fight.exe share. The canvas carries the live fight (`canvas.world`), so a test can set up a moment
// (who stands where, how much charge, how much health); what happens then always comes from real keys and real fingers.

type Log = { steps: FightEvent[][]; calls: string[][]; stop: () => void };
export type FightCanvas = HTMLCanvasElement & { world?: World; log?: Log };

export const stage = (page: Page) => page.locator('[data-fight]');
export const canvas = (page: Page) => stage(page).locator('canvas').first();
export const button = (page: Page, name: string | RegExp) => stage(page).getByRole('button', { name, exact: typeof name === 'string' });
export const pad = (page: Page, name: string) => stage(page).locator(`[data-pad="${name}"]`);
export const bar = (page: Page, name: string) => stage(page).locator(`[data-bar="${name}"]`);
export const screenIs = (page: Page, name: string, timeout = 5000) => expect(stage(page)).toHaveAttribute('data-screen', name, { timeout });

const world = (page: Page) => canvas(page).evaluateHandle((el: FightCanvas) => el.world!);
export const read = async <T>(page: Page, pick: (w: World) => T): Promise<T> => (await world(page)).evaluate(pick) as Promise<T>;
/** Waits for a moment of the fight, looking at every frame: some are over in a tenth of a second. */
export const when = async (page: Page, pick: (w: World) => boolean, timeout = 3000) => {
  await page.waitForFunction(pick, await world(page), { polling: 'raf', timeout });
};
/** The same for the start of a move. */
export const whenMove = async (page: Page, move: MoveId, timeout = 3000) => {
  await page.waitForFunction(([w, m]) => w.fighters[0].state === 'attack' && w.fighters[0].move === m, [await world(page), move] as const, { polling: 'raf', timeout });
};
/** Changes one of the two. */
export const set = (page: Page, side: Side, change: Partial<Fighter>) =>
  canvas(page).evaluate((el: FightCanvas, [s, c]) => void Object.assign(el.world!.fighters[s], c), [side, change] as const);

export const open = async (page: Page) => {
  await page.goto('/?open=fight');
  await screenIs(page, 'menu');
};
export const inFight = (page: Page) => expect.poll(() => read(page, (w) => w.phase), { timeout: 15_000 }).toBe('fight');
/** Skips the bows before a round: a test that is about something else needn't watch them. */
export const hurry = async (page: Page) => {
  await canvas(page).evaluate((el: FightCanvas, end) => void (el.world!.phase === 'intro' && (el.world!.t = Math.max(el.world!.t, end))), RULES.INTRO - 4);
  await inFight(page);
};
/** From the menu into the fight itself. */
export const start = async (page: Page, name = 'Fight') => {
  await button(page, name).click();
  await screenIs(page, 'playing');
  await inFight(page);
};
export const twoPlayers = async (page: Page) => {
  await button(page, 'Versus').click();
  await button(page, /A friend/).click();
};

/** Enough health that nothing in a test ends the round by accident. */
export const PLENTY = { hp: 800, hpGhost: 800 } as const;

/** Both free and on their feet, `gap` apart, the first one at `x` (else they share the middle). Nothing in the air, nothing going on. */
export const square = (page: Page, { gap = 36, x, me = {}, foe = {} }: { gap?: number; x?: number; me?: Partial<Fighter>; foe?: Partial<Fighter> } = {}) =>
  canvas(page).evaluate(
    (el: FightCanvas, [at, apart, one, two]) => {
      const w = el.world!;
      Object.assign(w, { shots: [], stop: 0, flash: null, struggle: null, slow: 0, clock: 5000 });
      w.fighters.forEach((f, i) => {
        Object.assign(f, {
          x: at + i * apart, y: 0, vx: 0, vy: 0, face: (i ? -1 : 1) * Math.sign(apart), state: 'idle', t: 0, move: null, stun: 0, safe: 0, shotSafe: 0, guard: 100, shove: 0, spiked: false,
          landed: 0, touched: 'no', slow: { to: 1, left: 0 }, combo: { hits: 0, damage: 0, juggle: 0 }, chases: 0, chaseLeft: 0, escapeWait: 0, wings: 170, airDash: true, ...(i ? two : one),
        });
        Object.assign(f.own, { aloft: false, riposte: 0, age: 0, blows: 0, lastShot: 0, splats: 0, big: false, through: 0, typed: [] });
      });
    },
    [x ?? RULES.STAGE_W / 2 - gap / 2, gap, me, foe] as const
  );

/** Toe to toe in the middle, and he can't do a thing about it. */
export const faceOff = (page: Page, more: Partial<Fighter> = {}) => square(page, { foe: { state: 'hurt', stun: 40, ...more } });

/**
 * Takes the CPU's hands off the buttons for the rest of the match: he stands there and takes it. What he does by himself is
 * another matter (npm run test:fight); here he must not decide whether a test passes. `holds` stays down all the time, and
 * `shoots` is one press of the shot button, which a CPU has to be given on a phone, where no friend can sit next to you.
 */
export const dummy = (page: Page, holds: Partial<Pad> = {}, shoots = false) =>
  canvas(page).evaluate(
    (el: FightCanvas, [held, shot]) => {
      const w = el.world!;
      const tie = (f: Fighter, press: boolean) => {
        const none = Object.fromEntries(Object.keys(f.pressed).map((b) => [b, !!(held as Record<string, boolean>)[b]])) as Pad;
        const ages = { ...f.pressed, ...(press ? { shot: 0 } : {}) };
        f.pad = new Proxy(none, { set: () => true });
        // Presses get older, but there are no new ones.
        f.pressed = new Proxy(ages, { set: (all, b: Button, age: number) => (age > 0 && (all[b] = age), true) });
        // And nothing waits for its turn in a string.
        Object.defineProperty(f.own, 'typed', { configurable: true, enumerable: true, get: () => [], set: () => undefined });
      };
      let now = w.fighters;
      tie(now[1], shot);
      // Every round comes with two new ones.
      Object.defineProperty(w, 'fighters', { configurable: true, enumerable: true, get: () => now, set: (v) => { now = v; tie(now[1], false); } });
    },
    [holds, shoots] as const
  );

/** Writes down everything that happens from here on, and every call that shows next to the bars. */
export const record = (page: Page) =>
  canvas(page).evaluate((el: FightCanvas) => {
    const w = el.world!;
    el.log?.stop();
    const steps: FightEvent[][] = [];
    const calls: string[][] = [[], []];
    let now = w.events;
    Object.defineProperty(w, 'events', { configurable: true, enumerable: true, get: () => now, set: (v) => steps.push((now = v)) });
    const lines = [0, 1].map((s) => el.parentElement!.querySelector<HTMLElement>(`[data-call="${s}"]`)!);
    const look = () => lines.forEach((line, s) => {
      const text = line.style.visibility === 'visible' ? line.textContent ?? '' : '';
      if (text && calls[s][calls[s].length - 1] !== text) calls[s].push(text);
    });
    const seen = new MutationObserver(look);
    lines.forEach((line) => seen.observe(line, { childList: true, characterData: true, subtree: true, attributes: true }));
    el.log = { steps, calls, stop: () => seen.disconnect() };
  });
export const events = (page: Page) => canvas(page).evaluate((el: FightCanvas) => el.log!.steps.flat());
export const eventsOf = async <T extends FightEvent['type']>(page: Page, type: T) => (await events(page)).filter((e) => e.type === type) as Array<FightEvent & { type: T }>;
export const calls = (page: Page, side: Side) => canvas(page).evaluate((el: FightCanvas, s) => el.log!.calls[s], side);

/** Once more from the top if a slow computer missed the moment. Whatever `what` does has to set up everything it needs. */
export const again = (what: () => Promise<void>, timeout = 20_000) => expect(what).toPass({ timeout, intervals: [50] });

/** Held long enough for a slow computer to see it. */
export const press = async (page: Page, code: string) => page.keyboard.press(code, { delay: 60 });

const KEYS: Record<Button, string> = {
  left: 'KeyA', right: 'KeyD', up: 'KeyW', charge: 'KeyS', light: 'KeyJ', heavy: 'KeyK', block: 'KeyL', shot: 'KeyU', super: 'KeyI', dash: 'Space',
};
const PUSH: Partial<Record<Button, [number, number]>> = { left: [-1, 0], right: [1, 0], up: [0, -1], charge: [0, 1] };

/** The visitor's hands: real keys on a desktop, real fingers on a phone. The left thumb has the stick, the right one the buttons. */
export class Hands {
  private fingers = new Map<string, { x: number; y: number; id: number }>();
  private held = new Set<Button>();
  private cdp?: CDPSession;
  private next = 1;
  constructor(readonly page: Page, readonly touch: boolean) {}

  private async send(type: 'touchStart' | 'touchMove' | 'touchEnd', at?: number) {
    this.cdp ??= await this.page.context().newCDPSession(this.page);
    await this.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: Array.from(this.fingers.values()), ...(at ? { timestamp: at } : {}) });
  }
  private async middle(what: string) {
    const b = (await stage(this.page).locator(what).boundingBox())!;
    return { x: b.x + b.width / 2, y: b.y + b.height / 2, reach: Math.min(44, Math.min(b.width, b.height) * 0.4) };
  }
  private async lift(finger: string, at?: number) {
    if (!this.fingers.delete(finger)) return;
    // The others stay where they are: whoever is missing from the list has let go.
    await this.send(this.fingers.size ? 'touchMove' : 'touchEnd', at);
  }
  /** Puts the thumb where the held directions point; without any, takes it off. */
  private async stick() {
    const dirs = Array.from(this.held).flatMap((b) => (PUSH[b] ? [PUSH[b]!] : []));
    if (!dirs.length) return this.lift('stick');
    const at = await this.middle('[data-stick]');
    const old = this.fingers.get('stick');
    if (!old) {
      this.fingers.set('stick', { x: at.x, y: at.y, id: this.next++ });
      await this.send('touchStart');
    }
    const [dx, dy] = dirs.reduce(([a, b], [c, d]) => [a + c, b + d], [0, 0]);
    this.fingers.set('stick', { x: at.x + dx * at.reach, y: at.y + dy * at.reach, id: this.fingers.get('stick')!.id });
    await this.send('touchMove');
  }

  async hold(b: Button) {
    this.held.add(b);
    if (!this.touch) return this.page.keyboard.down(KEYS[b]);
    if (PUSH[b]) return this.stick();
    const at = await this.middle(`[data-pad="${b}"]`);
    this.fingers.set(b, { x: at.x, y: at.y, id: this.next++ });
    await this.send('touchStart');
  }
  async letGo(b: Button) {
    this.held.delete(b);
    if (!this.touch) return this.page.keyboard.up(KEYS[b]);
    return PUSH[b] ? this.stick() : this.lift(b);
  }
  /** Everything up. */
  async rest() {
    for (const b of Array.from(this.held)) await this.letGo(b);
  }
  async tap(b: Button, ms = 60) {
    await this.hold(b);
    await this.page.waitForTimeout(ms);
    await this.letGo(b);
  }
  /** A quick push of the left thumb to one side, and off the glass. Its times are fixed: a busy computer must not turn it into a slow one. */
  async flick(across: number, down = 0) {
    const at = await this.middle('[data-stick]');
    const id = this.next++;
    const now = Date.now() / 1000;
    this.fingers.set('stick', { x: at.x, y: at.y, id });
    await this.send('touchStart', now);
    this.fingers.set('stick', { x: at.x + across * at.reach, y: at.y + down * at.reach, id });
    await this.send('touchMove', now + 0.04);
    await this.lift('stick', now + 0.08);
  }
  /** Up, a little back, and up again, with a thumb that never leaves the stick. It stays up. */
  async dip() {
    const at = await this.middle('[data-stick]');
    const id = this.next++;
    this.held.add('up');
    const to = async (type: 'touchStart' | 'touchMove', y: number, wait: number) => {
      this.fingers.set('stick', { x: at.x, y: at.y - y, id });
      await this.send(type);
      await this.page.waitForTimeout(wait);
    };
    await to('touchStart', 0, 0);
    await to('touchMove', at.reach, 120);
    await to('touchMove', at.reach - 14, 40);
    await to('touchMove', at.reach, 0);
  }
}
