import { test, expect, type Page } from '@playwright/test';
import { TEXT } from '../../src/components/fight/text';
import { ROSTER, specFor } from '../../src/lib/games/fight/roster';
import { FIGHTER_IDS, RULES, type Button, type FighterId, type MoveId } from '../../src/lib/games/fight/types';
import {
  again, bar, button, calls, canvas, dummy, events, eventsOf, Hands, hurry, open, pad, PLENTY, read, record, screenIs, set, square, stage, when, whenMove, type FightCanvas,
} from './fight-kit';
import { prepare, watchErrors } from './helpers';

// What can be done in a fight of Fight.exe, move by move: each with the keys or the fingers a visitor would use, and what
// came of it in the world and on the page. Wherever the CPU could decide the outcome, its hands are tied (`dummy`).

const EN = TEXT.en;
const MID = RULES.STAGE_W / 2;

/** Straight into a fight of these two, with the hints for newcomers already told. */
const versus = async (page: Page, me: FighterId, foe: FighterId, more: Record<string, unknown> = {}) => {
  await prepare(page, { storage: { adam_os_fight: { mode: 'versus', me, foe, place: 'board', told: ['charge', 'over', 'fly', 'shot', 'chase'], ...more } } });
  await open(page);
  await button(page, EN.fight).click();
  await screenIs(page, 'playing');
  await hurry(page);
};

/** One button after the other, each as soon as the move before it has begun. */
const string = async (page: Page, hands: Hands, buttons: Button[], moves: MoveId[]) => {
  for (const [i, b] of Array.from(buttons.entries())) {
    await hands.tap(b, 40);
    await whenMove(page, moves[i], 1500);
  }
};

const total = async (page: Page, side: 0 | 1) => (await eventsOf(page, 'hit')).filter((e) => e.side === side).reduce((sum, e) => sum + e.damage, 0);

/** Holds Heavy until it has become the smash, which blows whoever stands there away. */
const smash = async (page: Page, hands: Hands) => {
  await hands.hold('heavy');
  await whenMove(page, 'smash').finally(() => hands.rest());
};

test.describe('Fight.exe, move by move', () => {
  test('light, light, heavy: a mix, with its name', async ({ page, isMobile }) => {
    const errors = watchErrors(page);
    await versus(page, 'adam', 'spider');
    await dummy(page);
    const hands = new Hands(page, isMobile);
    await again(async () => {
      await square(page, { foe: PLENTY });
      await record(page);
      await string(page, hands, ['light', 'light', 'heavy'], ['light1', 'light2', 'mixA']);
      await expect.poll(() => calls(page, 0), { timeout: 2000 }).toContain(EN.moves.adam.mixA);
      await expect.poll(async () => (await eventsOf(page, 'combo')).length, { timeout: 4000 }).toBeGreaterThan(0);
    });
    expect((await eventsOf(page, 'swing')).filter((e) => e.side === 0).map((e) => e.move)).toEqual(['light1', 'light2', 'mixA']);
    // One combo, and every blow of it counted.
    const [combo] = await eventsOf(page, 'combo');
    expect(combo.hits).toBe(2 + ROSTER.adam.moves.mixA.hits.length);
    expect(await read(page, (w) => w.fighters[1].hp)).toBe(PLENTY.hp - (await total(page, 0)));
    await expect(stage(page).locator('[data-hud="combo-0"]')).toContainText(EN.hits(combo.hits));
    expect(errors).toEqual([]);
  });

  test('typed at a person\'s own speed, ahead of the blows: the whole string comes out', async ({ page, isMobile }) => {
    await versus(page, 'firewall', 'spider');
    await dummy(page);
    const hands = new Hands(page, isMobile);
    const swings = async () => (await eventsOf(page, 'swing')).filter((e) => e.side === 0).map((e) => e.move);
    for (const [buttons, moves] of [
      [['heavy', 'heavy', 'heavy'], ['heavy', 'heavy2', 'heavy3']],
      [['light', 'light', 'light', 'heavy'], ['light1', 'light2', 'light3', 'mixB']],
    ] as Array<[Button[], MoveId[]]>) {
      await again(async () => {
        await square(page, { foe: PLENTY });
        await record(page);
        // Nobody waits for the blow to land before he presses the next one.
        for (const b of buttons) {
          await hands.tap(b, 60);
          await page.waitForTimeout(70);
        }
        await expect.poll(swings, { timeout: 2500 }).toEqual(moves);
      });
    }
  });

  test('heavy, light: Cold Joint, and his feet stick to the floor', async ({ page, isMobile }) => {
    await versus(page, 'adam', 'spider');
    await dummy(page, { left: true });
    const hands = new Hands(page, isMobile);
    await again(async () => {
      await square(page, { foe: PLENTY });
      await record(page);
      await string(page, hands, ['heavy', 'light'], ['heavy', 'mixC']);
      await expect.poll(() => calls(page, 0), { timeout: 2000 }).toContain('Cold Joint');
    });
    expect((await eventsOf(page, 'swing')).filter((e) => e.side === 0).map((e) => e.move)).toEqual(['heavy', 'mixC']);
    // He walks again after it, but slowly.
    await when(page, (w) => w.fighters[1].slow.left > 0 && (w.fighters[1].state === 'walk' || w.fighters[1].state === 'back'));
    const { speed, to } = await read(page, (w) => ({ speed: Math.abs(w.fighters[1].vx), to: w.fighters[1].slow.to }));
    expect(to).toBeLessThan(1);
    expect(speed).toBeLessThanOrEqual(ROSTER.spider.walk * to + 0.01);
  });

  test('the Overclock: from a full meter through his form to its end', async ({ page, isMobile }) => {
    const errors = watchErrors(page);
    await versus(page, 'adam', 'spider');
    await dummy(page);
    const hands = new Hands(page, isMobile);
    const meter = bar(page, 'charge-0');
    /** What leaves him when he presses Shot now. */
    const shot = async () => {
      await record(page);
      await again(async () => {
        await hands.tap('shot', 40);
        await expect.poll(async () => (await eventsOf(page, 'shoot')).length, { timeout: 1500 }).toBeGreaterThan(0);
      });
      return (await eventsOf(page, 'shoot')).map((e) => e.shot);
    };
    await square(page, { gap: 200, me: { charge: 90 }, foe: PLENTY });
    await record(page);
    await hands.hold('charge');
    await expect(meter).toHaveAttribute('data-tone', 'full', { timeout: 5000 });
    await when(page, (w) => w.flash?.kind === 'overclock', 5000);
    await when(page, (w) => w.fighters[0].form && !w.flash, 10_000);
    await hands.rest();
    // Stronger, and the meter is his clock now.
    await expect(meter).toHaveAttribute('data-tone', 'over');
    await expect(stage(page).locator('[data-hud="form-0"]')).toContainText(EN.forms.adam);
    if (isMobile) await expect(pad(page, 'super')).toContainText(EN.pads.final);
    const had = await read(page, (w) => w.fighters[0].charge);
    await expect.poll(() => read(page, (w) => w.fighters[0].charge)).toBeLessThan(had - 2);
    const spawned = (form: boolean) => specFor('adam', form, 'shot').spawn!.map((s) => s.shot);
    expect(spawned(true)).not.toEqual(spawned(false));
    expect(await shot()).toEqual(spawned(true));
    // The last of it runs out.
    await when(page, (w) => w.fighters[0].state === 'idle' && !w.shots.length);
    await record(page);
    await set(page, 0, { charge: 1 });
    await when(page, (w) => !w.fighters[0].form, 5000);
    expect((await eventsOf(page, 'cooldown')).map((e) => e.side)).toEqual([0]);
    await expect.poll(() => calls(page, 0)).toContain(EN.formOver);
    await expect(meter).toHaveAttribute('data-tone', 'rest');
    await expect(stage(page).locator('[data-hud="form-0"]')).toHaveText('');
    await set(page, 0, { charge: 60 });
    expect(await shot()).toEqual(spawned(false));
    expect(errors).toEqual([]);
  });

  test('flying: up, up again, about, a blow from above, and down', async ({ page, isMobile }) => {
    const errors = watchErrors(page);
    await versus(page, 'adam', 'spider');
    await dummy(page);
    const hands = new Hands(page, isMobile);
    const me = () => read(page, (w) => ({ x: w.fighters[0].x, y: w.fighters[0].y, state: w.fighters[0].state, wings: w.fighters[0].wings }));
    const takeOff = async () => {
      await hands.tap('up');
      await when(page, (w) => w.fighters[0].state === 'air');
      await hands.hold('up');
      await when(page, (w) => w.fighters[0].state === 'fly', 1000).catch(async (e) => {
        await hands.rest();
        throw e;
      });
    };
    await again(async () => {
      await square(page, { gap: 180, foe: PLENTY });
      await record(page);
      await takeOff();
      await when(page, (w) => w.fighters[0].y > 70).finally(() => hands.rest());
    });
    expect((await eventsOf(page, 'fly')).map((e) => e.side)).toEqual([0]);
    // Along, without coming down.
    const from = await me();
    await hands.hold('right');
    await page.waitForFunction(([w, x]) => w.fighters[0].x > x, [await canvas(page).evaluateHandle((el: FightCanvas) => el.world!), from.x + 45] as const, { polling: 'raf', timeout: 3000 });
    const there = await me();
    await hands.rest();
    expect(there.state).toBe('fly');
    expect(there.y).toBeGreaterThan(50);
    expect(there.wings).toBeLessThan(RULES.FLY_TIME);
    // A blow from up there.
    await again(async () => {
      await set(page, 0, { x: MID - 28, y: 24, vx: 0, vy: 0, wings: 150 });
      await set(page, 1, { x: MID, y: 0, state: 'idle', safe: 0, stun: 0, ...PLENTY });
      if ((await me()).state !== 'fly') {
        await when(page, (w) => w.fighters[0].state === 'idle');
        await takeOff();
        await hands.rest();
        throw new Error('he had come down');
      }
      await record(page);
      await hands.tap('light', 40);
      await expect.poll(async () => (await eventsOf(page, 'hit')).length, { timeout: 1000, intervals: [30] }).toBeGreaterThan(0);
    });
    const [swing] = await eventsOf(page, 'swing');
    expect([swing.move, swing.y > 0]).toEqual(['airLight', true]);
    expect(await read(page, (w) => w.fighters[1].hp)).toBeLessThan(PLENTY.hp);
    // Down with the stick or the key, and the wings are whole again.
    await again(async () => {
      if ((await me()).y === 0) await takeOff();
      await hands.rest();
      await when(page, (w) => w.fighters[0].state === 'fly', 1000);
      await set(page, 0, { y: 60, vy: 0, wings: 150 });
      await record(page);
      await hands.hold('charge');
      await when(page, (w) => w.fighters[0].y === 0).finally(() => hands.rest());
      expect((await eventsOf(page, 'land')).map((e) => e.side)).toEqual([0]);
    });
    await expect.poll(async () => (await me()).wings).toBe(RULES.FLY_TIME);
    // Nobody stays up for ever: without wings he falls, whatever he holds.
    await again(async () => {
      await square(page, { gap: 180, foe: PLENTY });
      await takeOff();
      await set(page, 0, { wings: 10 });
      await when(page, (w) => w.fighters[0].state === 'air', 2000).finally(() => hands.rest());
      await when(page, (w) => w.fighters[0].y === 0);
    });
    expect(errors).toEqual([]);
  });

  test('after a blast, a dash is there before him', async ({ page, isMobile }) => {
    await versus(page, 'adam', 'spider');
    await dummy(page);
    const hands = new Hands(page, isMobile);
    await again(async () => {
      await square(page, { x: MID - 150, gap: 38, foe: PLENTY });
      await record(page);
      await smash(page, hands);
      await when(page, (w) => w.fighters[0].chaseLeft > 0);
      if (isMobile) await expect(pad(page, 'dash')).toHaveAttribute('data-other', 'chase', { timeout: 400 });
      await hands.tap('dash', 40);
      await expect.poll(async () => (await eventsOf(page, 'chase')).length, { timeout: 1000, intervals: [30] }).toBe(1);
    });
    const [gone] = await eventsOf(page, 'chase');
    expect(gone.side).toBe(0);
    // He blew him far away, and stands next to him in the air.
    expect(Math.abs(gone.x - gone.fromX)).toBeGreaterThan(40);
    expect(gone.y).toBeGreaterThan(0);
    await expect.poll(() => calls(page, 0)).toContain(EN.chase);
    // Once per combo.
    expect(await read(page, (w) => w.fighters[0].chases)).toBeLessThanOrEqual(1);
  });

  test('a dash gets him out of a combo, behind the other one', async ({ page, isMobile }) => {
    await versus(page, 'adam', 'spider');
    await dummy(page);
    const hands = new Hands(page, isMobile);
    const hit = { state: 'hurt', stun: 90, combo: { hits: 3, damage: 90, juggle: 0 }, ...PLENTY } as const;
    await square(page, { me: { ...hit, charge: 80 } });
    await record(page);
    if (isMobile) await expect(pad(page, 'dash')).toContainText(EN.pads.escape);
    await hands.tap('dash');
    await expect.poll(async () => (await eventsOf(page, 'escape')).length).toBe(1);
    expect(await read(page, (w) => [w.fighters[0].x > w.fighters[1].x, w.fighters[0].charge, w.fighters[0].combo.hits])).toEqual([true, 80 - RULES.ESCAPE_COST[0], 0]);
    await expect.poll(() => calls(page, 0)).toContain(EN.escape);
    // Not again so soon.
    await square(page, { me: { ...hit, charge: 80, escapeWait: 200 } });
    await record(page);
    if (isMobile) await expect(pad(page, 'dash')).toContainText(EN.buttons.dash);
    await hands.tap('dash');
    await page.waitForTimeout(200);
    expect(await eventsOf(page, 'escape')).toEqual([]);
  });

  test('two beams lock, and whoever hammers more wins', async ({ page, isMobile }) => {
    const errors = watchErrors(page);
    await versus(page, 'adam', 'spider', { friend: true });
    const hands = new Hands(page, isMobile);
    const meter = stage(page).locator('[data-struggle]');
    await expect(meter).toBeHidden();
    const lock = () =>
      again(async () => {
        const full = { charge: 100, ...PLENTY };
        await square(page, { gap: 190, me: full, foe: full });
        await record(page);
        if (isMobile) {
          // Nobody sits next to him on a phone: the other one gets his one press from the test.
          await dummy(page, { shot: true }, true);
          await hands.hold('shot');
        } else await Promise.all(['KeyR', 'KeyI'].map((k) => page.keyboard.down(k)));
        await when(page, (w) => !!w.struggle, 2500).finally(() => (isMobile ? hands.rest() : Promise.all(['KeyR', 'KeyI'].map((k) => page.keyboard.up(k)))));
      });
    /** One press of an attack button: his own or, on a desktop, the friend's. */
    const push = (side: 0 | 1) => (isMobile ? hands.tap('light', 15) : page.keyboard.press(side ? 'KeyK' : 'KeyF', { delay: 15 }));
    const won = async (winner: 0 | 1) => {
      await expect.poll(async () => (await eventsOf(page, 'struggleEnd')).map((e) => e.winner), { timeout: 8000 }).toEqual([winner]);
      await expect(meter).toBeHidden();
      const hp = await read(page, (w) => w.fighters.map((f) => f.hp));
      expect(hp[winner]).toBe(PLENTY.hp);
      expect(hp[1 - winner]).toBeLessThanOrEqual(PLENTY.hp - 150);
    };

    await lock();
    await expect(meter).toBeVisible();
    if (isMobile) await expect(pad(page, 'light')).toHaveAttribute('data-push', 'true');
    // The other one presses too, but not as often.
    for (let i = 1; (await read(page, (w) => w.struggle?.lead ?? 1)) < 0.35; i++) {
      await push(0);
      if (!isMobile && i % 3 === 0) await push(1);
    }
    await expect(meter).toHaveAttribute('data-lead', '0');
    while (await read(page, (w) => !!w.struggle)) await push(0);
    await won(0);
    expect((await eventsOf(page, 'mash')).filter((e) => e.side === 0).length).toBeGreaterThan(5);

    // And the other way round: on a phone he only watches.
    await lock();
    while (await read(page, (w) => !!w.struggle)) await (isMobile ? page.waitForTimeout(50) : push(1));
    await won(1);
    expect(errors).toEqual([]);
  });

  test('a wall cracks, breaks, and stays broken', async ({ page, isMobile }) => {
    test.setTimeout(60_000);
    const errors = watchErrors(page);
    await versus(page, 'adam', 'spider');
    await dummy(page);
    const hands = new Hands(page, isMobile);
    const right = RULES.STAGE_W - RULES.WALL - 24;
    const left = RULES.WALL + 24;
    /** Blows him into the wall next to him. Says which wall it was, and how badly it took it. */
    const into = async (side: 0 | 1) => {
      const before = await read(page, (w) => [...w.walls]);
      await again(async () => {
        await canvas(page).evaluate((el: FightCanvas, walls) => void (el.world!.walls = walls as [number, number]), before);
        await square(page, { x: side ? right - 38 : left + 38, gap: side ? 38 : -38, foe: PLENTY });
        await record(page);
        await smash(page, hands);
        await expect.poll(async () => (await eventsOf(page, 'wall')).length, { timeout: 2000 }).toBeGreaterThan(0);
      });
      const [{ wall, level }] = await eventsOf(page, 'wall');
      expect(wall).toBe(side);
      return level;
    };
    expect([await into(1), await into(1)]).toEqual([1, 2]);
    expect(await read(page, (w) => w.walls)).toEqual([0, 2]);
    expect(await into(1)).toBe(RULES.WALL_LEVELS);
    // Out through the hole, and back from above. That costs more than the blow.
    await expect.poll(() => calls(page, 0)).toContain(EN.wallBreak);
    expect(await read(page, (w) => w.walls)).toEqual([0, 3]);
    await expect.poll(async () => (await eventsOf(page, 'bounce')).some((e) => e.side === 1 && e.hard), { timeout: 5000 }).toBe(true);
    expect(await read(page, (w) => w.fighters[1].hp)).toBeLessThan(PLENTY.hp - (await total(page, 0)) - 20);
    await when(page, (w) => w.fighters[1].y === 0 && w.fighters[1].state === 'idle', 6000);
    expect(await read(page, (w) => w.fighters[1].x)).toBeLessThanOrEqual(RULES.STAGE_W - RULES.WALL);
    // Only once: from now on he just sticks to what is left of it.
    expect(await into(1)).toBeLessThan(RULES.WALL_LEVELS);
    expect(await calls(page, 0)).not.toContain(EN.wallBreak);
    // The other side has a wall of its own.
    await canvas(page).evaluate((el: FightCanvas) => void (el.world!.walls = [2, el.world!.walls[1]]));
    expect(await into(0)).toBe(RULES.WALL_LEVELS);
    expect(await read(page, (w) => w.walls)).toEqual([3, 3]);
    expect(errors).toEqual([]);
  });

  test('a perfect block and a dash: behind him, for nothing', async ({ page, isMobile }) => {
    test.skip(isMobile, 'two keyboards worth of keys');
    await versus(page, 'adam', 'spider', { friend: true });
    await square(page, { me: PLENTY, foe: { ...PLENTY, charge: 0 } });
    await record(page);
    // Seven steps are too few for a test runner's reflexes, so the page itself watches the blow and presses the keys.
    await canvas(page).evaluate(
      (el: FightCanvas, at) =>
        new Promise<void>((done, fail) => {
          const key = (type: string, code: string) => (document.activeElement ?? window).dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true, cancelable: true }));
          let stage: 'wait' | 'blocked' = 'wait';
          let frames = 0;
          key('keydown', 'KeyG');
          const look = () => {
            const [a, b] = el.world!.fighters;
            if (++frames > 600) return fail(new Error('nothing came'));
            // Let go early: held, it would become the smash.
            if (stage === 'wait' && a.state === 'attack' && a.t > 0) key('keyup', 'KeyG');
            if (stage === 'wait' && a.state === 'attack' && a.t >= at) {
              stage = 'blocked';
              key('keydown', 'Semicolon');
            } else if (stage === 'blocked' && b.charge > 0) {
              key('keyup', 'Semicolon');
              key('keydown', 'Slash');
              setTimeout(() => (key('keyup', 'Slash'), done()), 60);
              return;
            }
            requestAnimationFrame(look);
          };
          requestAnimationFrame(look);
        }),
      ROSTER.adam.moves.heavy.hits[0].from - 4
    );
    await expect.poll(async () => (await events(page)).flatMap((e) => (e.type === 'perfect' || e.type === 'escape' ? [[e.type, e.side]] : []))).toEqual([['perfect', 1], ['escape', 1]]);
    expect(await read(page, (w) => [w.fighters[1].x < w.fighters[0].x, w.fighters[1].hp])).toEqual([true, PLENTY.hp]);
    expect(await read(page, (w) => w.fighters[1].charge)).toBeGreaterThanOrEqual(12);
  });
});

test.describe('Fight.exe under two thumbs', () => {
  test.beforeEach(({ isMobile }) => test.skip(!isMobile, 'touch only'));

  test('a flick dashes, also in the air; up again flies', async ({ page }) => {
    await versus(page, 'adam', 'spider');
    await dummy(page);
    const hands = new Hands(page, true);
    for (const [across, type] of [[1, 'dash'], [-1, 'backdash']] as const) {
      await square(page, { gap: 170, foe: PLENTY });
      await record(page);
      const x = await read(page, (w) => w.fighters[0].x);
      await hands.flick(across);
      await expect.poll(async () => (await eventsOf(page, type)).map((e) => e.side)).toEqual([0]);
      await when(page, (w) => w.fighters[0].state === 'idle');
      expect((await read(page, (w) => w.fighters[0].x) - x) * across).toBeGreaterThan(20);
    }
    // One thumb that never leaves the glass: up, a little down, up again.
    await again(async () => {
      await square(page, { gap: 170, foe: PLENTY });
      await record(page);
      await hands.dip();
      await when(page, (w) => w.fighters[0].state === 'fly' && w.fighters[0].y > 30, 1500).finally(() => hands.rest());
    });
    expect((await eventsOf(page, 'fly')).length).toBe(1);
    const y = await read(page, (w) => w.fighters[0].y);
    await hands.flick(0, -1);
    await expect.poll(async () => (await eventsOf(page, 'airdash')).length).toBe(1);
    await expect.poll(() => read(page, (w) => w.fighters[0].y)).toBeGreaterThan(y + 15);
  });

  test('a button held is another move', async ({ page }) => {
    await versus(page, 'adam', 'spider');
    await dummy(page);
    const hands = new Hands(page, true);
    for (const [b, short, long] of [['heavy', 'heavy', 'smash'], ['shot', 'shot', 'beam']] as const) {
      await square(page, { gap: 160, me: { charge: 100 }, foe: PLENTY });
      await record(page);
      await hands.hold(b);
      await whenMove(page, long).finally(() => hands.rest());
      await when(page, (w) => w.fighters[0].state === 'idle', 5000);
      expect((await eventsOf(page, 'swing')).map((e) => e.move)).toEqual([short, long]);
      // Let go at once, it stays the small one.
      await again(async () => {
        await square(page, { gap: 160, me: { charge: 100 }, foe: PLENTY });
        await record(page);
        await hands.tap(b, 20);
        await when(page, (w) => w.fighters[0].state === 'idle' && !w.shots.length, 5000);
        expect((await eventsOf(page, 'swing')).map((e) => e.move)).toEqual([short]);
      });
    }
  });

  test('the stick down charges, and the buttons say what they do now', async ({ page }) => {
    await versus(page, 'adam', 'spider');
    await dummy(page);
    const hands = new Hands(page, true);
    const words = async (...want: string[]) => {
      for (const [i, b] of Array.from(['light', 'heavy', 'shot', 'super', 'dash', 'block'].entries())) await expect(pad(page, b)).toHaveText(want[i]);
    };
    const { buttons: plain, pads } = EN;
    await square(page, { gap: 180, me: { charge: 30 }, foe: PLENTY });
    await words(plain.light, plain.heavy, plain.shot, plain.super, plain.dash, plain.block);
    await expect(pad(page, 'super')).toHaveAttribute('data-ready', 'false');
    await hands.hold('charge');
    await when(page, (w) => w.fighters[0].state === 'charge' && w.fighters[0].charge > 40);
    await words(pads.sweep, pads.launch, pads.special, plain.super, plain.dash, plain.block);
    // Two thumbs: the left one down, the right one on what is written there.
    for (const [b, move] of [['light', 'sweep'], ['heavy', 'launch'], ['shot', 'special']] as const) {
      await when(page, (w) => w.fighters[0].state === 'charge' && w.fighters[0].t > 8, 5000);
      await record(page);
      await hands.tap(b, 40);
      await expect.poll(async () => (await eventsOf(page, 'swing')).map((e) => e.move)).toEqual([move]);
    }
    await hands.rest();
    await words(plain.light, plain.heavy, plain.shot, plain.super, plain.dash, plain.block);
    await square(page, { gap: 180, me: { form: true, charge: 100 }, foe: PLENTY });
    await words(plain.light, plain.heavy, plain.shot, pads.final, plain.dash, plain.block);
    await expect(pad(page, 'super')).toHaveAttribute('data-ready', 'true');
    await hands.tap('super');
    await whenMove(page, 'final');
  });
});

// ------------------------------------------------------------------ the picture

/** Looks at every picture while `kind` lasts: how far each one has slipped against the one before, and whether it is enlarged. */
const watchPicture = (page: Page, kind: 'stop' | 'overclock') =>
  canvas(page).evaluate(
    (el: FightCanvas, what) =>
      new Promise<{ slips: Array<[number, number]>; doubled: number; seen: number }>((done, fail) => {
        const g = el.getContext('2d')!;
        const [W, H] = [el.width, el.height];
        const shots: Uint32Array[] = [];
        let frames = 0;
        let time = -1;
        const on = () => (what === 'stop' ? el.world!.stop > 0 && el.world!.fighters[1].state === 'launched' : el.world!.flash?.kind === 'overclock');
        const look = () => {
          if (++frames > 1200) return fail(new Error('it never came'));
          if (on() && el.world!.time !== time) {
            time = el.world!.time;
            shots.push(new Uint32Array(g.getImageData(0, 0, W, H).data.buffer));
          } else if (!on() && shots.length > 3) return done(measure());
          requestAnimationFrame(look);
        };
        const measure = () => {
          const slips: Array<[number, number]> = [];
          for (let i = 1; what === 'stop' && i < shots.length; i++) {
            let best = [Infinity, 0, 0];
            for (let dy = -7; dy <= 7; dy++) for (let dx = -7; dx <= 7; dx++) {
              let off = 0;
              for (let y = 8; y < H - 8; y += 3) for (let x = 8 + (y % 5); x < W - 8; x += 5) if (shots[i][y * W + x] !== shots[i - 1][(y + dy) * W + x + dx]) off++;
              // Ties go to the picture that stands still.
              const cost = off + (Math.abs(dx) + Math.abs(dy)) * 0.01;
              if (cost < best[0]) best = [cost, dx, dy];
            }
            slips.push([best[1], best[2]]);
          }
          // Twice as large: colours only change at every second pixel.
          const doubled = shots.filter((p) => {
            let [odd, even] = [0, 0];
            for (let y = 0; y < H; y++) for (let x = 1; x < W; x++) if (p[y * W + x] !== p[y * W + x - 1]) (x % 2 ? odd++ : even++);
            return odd === 0 && even > 300;
          }).length;
          return { slips, doubled, seen: shots.length };
        };
        requestAnimationFrame(look);
      }),
    kind
  );

/** The same two moments with and without motion: the hardest blow there is, and the power-up scene. */
const bigMoments = async (page: Page, isMobile: boolean) => {
  await versus(page, 'adam', 'spider');
  await dummy(page);
  const hands = new Hands(page, isMobile);
  await square(page, { foe: PLENTY });
  const blow = watchPicture(page, 'stop');
  await smash(page, hands);
  const { slips } = await blow;
  await square(page, { gap: 120, me: { charge: 99 }, foe: PLENTY });
  const scene = watchPicture(page, 'overclock');
  await hands.hold('charge');
  const { doubled, seen } = await scene;
  await hands.rest();
  // The camera may glide after them, always the same way. Up and down, or there and back, is a shake.
  const ways = new Set(slips.map(([dx]) => Math.sign(dx)).filter(Boolean));
  return { shakes: slips.some(([, dy]) => dy !== 0) || ways.size > 1, doubled, seen, slips };
};

test.describe('Fight.exe, the picture', () => {
  test('with reduced motion nothing shakes and nothing jumps closer', async ({ page, isMobile }) => {
    const { shakes, doubled, seen, slips } = await bigMoments(page, isMobile);
    expect(slips.length).toBeGreaterThan(3);
    expect(shakes, JSON.stringify(slips)).toBe(false);
    expect(seen).toBeGreaterThan(20);
    expect(doubled).toBe(0);
  });

  test.describe('with motion on', () => {
    test.use({ contextOptions: { reducedMotion: 'no-preference' } });

    test('the same moments shake and lean in', async ({ page, isMobile }) => {
      const { shakes, doubled, slips } = await bigMoments(page, isMobile);
      expect(shakes, JSON.stringify(slips)).toBe(true);
      expect(doubled).toBeGreaterThan(3);
    });

    // Every fighter once under the visitor's hands and once under the CPU's, with full meters again and again.
    const PLAN: Array<[Button, number, Button?]> = [
      ['right', 260], ['light', 40], ['light', 40], ['heavy', 60], ['shot', 40], ['up', 60], ['up', 90], ['light', 40], ['heavy', 40], ['shot', 320], ['super', 60], ['dash', 40], ['light', 40],
      ['heavy', 320], ['dash', 40], ['light', 40, 'charge'], ['charge', 900], ['shot', 40, 'charge'], ['heavy', 40, 'charge'], ['up', 60], ['block', 260], ['super', 60], ['heavy', 40], ['light', 40],
    ];
    for (const [i, me] of Array.from(FIGHTER_IDS.entries())) {
      const foe = FIGHTER_IDS[(i + 3) % FIGHTER_IDS.length];
      const place = (['board', 'cloud', 'scrap', 'psu'] as const)[i % 4];

      test(`${me} against ${foe}: a wild fight with the CPU, and no error`, async ({ page, isMobile }) => {
        const errors = watchErrors(page);
        await versus(page, me, foe, { skill: 'hard', place });
        await record(page);
        const hands = new Hands(page, isMobile);
        // How much of this gets through is the CPU's business. What counts is that nothing breaks.
        const end = Date.now() + 9000;
        for (let n = 0; Date.now() < end; n++) {
          const [b, ms, too] = PLAN[n % PLAN.length];
          if (n % 8 === 0) await canvas(page).evaluate((el: FightCanvas, hp) => el.world!.fighters.forEach((f) => Object.assign(f, { hp, hpGhost: hp, charge: 100 })), PLENTY.hp);
          if (too) await hands.hold(too);
          await hands.tap(b, ms);
          if (too) await hands.letGo(too);
        }
        expect((await eventsOf(page, 'swing')).some((e) => e.side === 0)).toBe(true);
        await screenIs(page, 'playing');
        expect(errors).toEqual([]);
      });

      test(`${me} does everything a meter pays for, before and after the Overclock`, async ({ page, isMobile }) => {
        test.skip(isMobile, 'the same fighters and the same drawings on every screen');
        test.setTimeout(60_000); // twenty seconds of nothing but supers
        const errors = watchErrors(page);
        await versus(page, me, foe, { place });
        await dummy(page);
        const hands = new Hands(page, false);
        const free = () => when(page, (w) => !w.flash && w.fighters[0].state !== 'attack' && w.fighters[0].y === 0, 8000);
        const big = async (last: 'super' | 'final') => {
          for (const move of ['shot', 'special', 'beam', last] as const) {
            await again(async () => {
              await square(page, { gap: 70, me: { charge: 100 }, foe: PLENTY });
              await record(page);
              if (move === 'special') await hands.hold('charge');
              await hands.hold(move === last ? 'super' : 'shot');
              if (move === 'shot' || move === 'special') await hands.letGo('shot');
              await whenMove(page, move, 1500).finally(() => hands.rest());
            });
            await free();
          }
          await expect.poll(() => calls(page, 0)).toContain(EN.moves[me][last]);
        };
        await big('super');
        await square(page, { gap: 150, me: { charge: 100 }, foe: PLENTY });
        await hands.hold('charge');
        await when(page, (w) => w.fighters[0].form && !w.flash, 8000).finally(() => hands.rest());
        await big('final');
        expect(errors).toEqual([]);
      });
    }
  });
});
