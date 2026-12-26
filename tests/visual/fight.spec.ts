import { test, expect, type Page } from '@playwright/test';
import { scoreOf, won, type Save } from '../../src/components/fight/save';
import { TEXT } from '../../src/components/fight/text';
import { ROSTER } from '../../src/lib/games/fight/roster';
import { RULES, type Fighter, type World } from '../../src/lib/games/fight/types';
import { noSideScroll, prepare, turnPhone, watchErrors } from './helpers';

// Fight.exe, played with real keys and real fingers. The canvas carries the live fight (`canvas.world`), so a test can
// put the two next to each other or leave someone at 1 health; the hit itself always comes from the player.

type FightCanvas = HTMLCanvasElement & { world?: World };

const stage = (page: Page) => page.locator('[data-fight]');
const canvas = (page: Page) => stage(page).locator('canvas').first();
const button = (page: Page, name: string | RegExp) => stage(page).getByRole('button', { name, exact: typeof name === 'string' });
const screenIs = (page: Page, name: string) => expect(stage(page)).toHaveAttribute('data-screen', name);

const read = async <T>(page: Page, pick: (w: World) => T): Promise<T> => (await canvas(page).evaluateHandle((el: FightCanvas) => el.world!)).evaluate(pick) as Promise<T>;
/** Changes one of the two. */
const set = (page: Page, side: 0 | 1, change: Partial<Fighter>) =>
  canvas(page).evaluate((el: FightCanvas, [s, c]) => void Object.assign(el.world!.fighters[s], c), [side, change] as const);

const openIcon = async (page: Page, isMobile: boolean) => {
  const icon = page.locator('[data-icon-id="fight"]');
  if (isMobile) await icon.tap();
  else await icon.dblclick();
};

const open = async (page: Page) => {
  await page.goto('/?open=fight');
  await screenIs(page, 'menu');
};

/** From the menu into the fight itself. */
const start = async (page: Page) => {
  await button(page, 'Fight').click();
  await screenIs(page, 'playing');
  await inFight(page);
};
const inFight = (page: Page) => expect.poll(() => read(page, (w) => w.phase), { timeout: 15_000 }).toBe('fight');

const twoPlayers = async (page: Page) => {
  await button(page, 'Versus').click();
  await button(page, /A friend/).click();
};

/** Toe to toe in the middle, and he can't do a thing about it. The first one has to be on his feet too: put on the floor in
 *  the middle of a flight, he would never land. */
const faceOff = (page: Page, more: Partial<Fighter> = {}) =>
  canvas(page).evaluate(
    (el: FightCanvas, [mid, extra]) => {
      const [a, b] = el.world!.fighters;
      Object.assign(a, { x: mid - 18, y: 0, vx: 0, vy: 0, face: 1, state: 'idle', t: 0, move: null, stun: 0 });
      Object.assign(b, { x: mid + 18, y: 0, vx: 0, vy: 0, face: -1, state: 'hurt', t: 0, move: null, stun: 40, safe: 0, guard: 100, ...extra });
    },
    [RULES.STAGE_W / 2, more] as const
  );

/** Held long enough for a slow computer to see it. */
const press = async (page: Page, code: string) => page.keyboard.press(code, { delay: 60 });

const lightHit = (page: Page, isMobile: boolean) => (isMobile ? stage(page).locator('[data-pad="light"]').tap() : press(page, 'KeyJ'));

/** A thumb on the stick, pushed to one side (1 or -1 across, 1 is down), and maybe one on a button. Gives back how to let go. */
const holdStick = async (page: Page, across: number, down: number, pad?: string) => {
  const middle = async (what: string) => {
    const b = (await stage(page).locator(what).boundingBox())!;
    return { x: b.x + b.width / 2, y: b.y + b.height / 2, reach: Math.min(b.width, b.height) * 0.4 };
  };
  const at = await middle('[data-stick]');
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', touchPoints: Array<{ x: number; y: number; id: number }>) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  await touch('touchStart', [{ x: at.x, y: at.y, id: 1 }]);
  const pushed = { x: at.x + across * at.reach, y: at.y + down * at.reach, id: 1 };
  await touch('touchMove', [pushed]);
  if (pad) {
    const b = await middle(`[data-pad="${pad}"]`);
    await touch('touchStart', [pushed, { x: b.x, y: b.y, id: 2 }]);
  }
  return async () => {
    await touch('touchEnd', []);
  };
};

/** Hits until it shows: a press can fall into a moment where he can't answer. */
const hitUntil = (page: Page, isMobile: boolean, more: Partial<Fighter>, done: () => Promise<boolean>) =>
  expect(async () => {
    await faceOff(page, more);
    await lightHit(page, isMobile);
    await expect.poll(done, { timeout: 700, intervals: [50] }).toBe(true);
  }).toPass({ timeout: 15_000, intervals: [50] });

const winRound = (page: Page, isMobile: boolean) => hitUntil(page, isMobile, { hp: 1 }, () => read(page, (w) => w.phase !== 'fight'));

const winMatch = async (page: Page, isMobile: boolean) => {
  await winRound(page, isMobile);
  await expect.poll(() => read(page, (w) => w.round), { timeout: 15_000 }).toBe(2);
  await inFight(page);
  await winRound(page, isMobile);
  await expect(stage(page)).toHaveAttribute('data-screen', 'result', { timeout: 15_000 });
};

test.describe('Fight.exe opens', () => {
  test('from its icon', async ({ page, isMobile }) => {
    const errors = watchErrors(page);
    await prepare(page);
    await page.goto('/');
    await openIcon(page, isMobile);
    await expect(page.getByRole('dialog', { name: 'Fight.exe' })).toBeVisible();
    await screenIs(page, 'menu');
    await noSideScroll(page);
    expect(errors).toEqual([]);
  });

  test('from the Start menu', async ({ page, isMobile }) => {
    test.skip(isMobile, 'phones have no Start menu');
    await prepare(page);
    await page.goto('/');
    await page.getByRole('button', { name: 'Open Start menu' }).click();
    await page.getByRole('menuitem', { name: 'Fight.exe' }).click();
    await screenIs(page, 'menu');
  });

  test('from a link with a friendly name', async ({ page }) => {
    await prepare(page);
    await page.goto('/?open=brawl');
    await expect(page.getByRole('dialog', { name: 'Fight.exe' })).toBeVisible();
  });

  test('and nothing of it is fetched before that', async ({ page, isMobile }) => {
    await prepare(page);
    const scripts: Array<Promise<string>> = [];
    page.on('response', (r) => {
      if (/\.js(\?|$)/.test(r.url())) scripts.push(r.text().catch(() => ''));
    });
    const has = async (word: string) => (await Promise.all(scripts)).some((s) => s.includes(word));
    await page.goto('/');
    // The popular apps are fetched when the page is idle, Lab.exe last. After it, anything that comes was asked for.
    await expect.poll(() => has('Serial monitor'), { timeout: 20_000 }).toBe(true);
    expect(await has('Dangling Pointer')).toBe(false);
    await openIcon(page, isMobile);
    await expect.poll(() => has('Dangling Pointer')).toBe(true);
  });
});

test.describe('Fight.exe', () => {
  test('a match starts, and a real press takes health', async ({ page, isMobile }) => {
    const errors = watchErrors(page);
    await prepare(page);
    await open(page);
    await expect(stage(page)).toHaveAttribute('data-mode', 'ladder');
    await start(page);
    const full = await read(page, (w) => w.fighters[1].hp);
    await hitUntil(page, isMobile, {}, () => read(page, (w) => w.fighters[1].hp).then((hp) => hp < full));
    await expect(stage(page).locator('[data-bar="hp-1"]')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('two rounds, a result, a rematch', async ({ page, isMobile }) => {
    const errors = watchErrors(page);
    await prepare(page);
    await open(page);
    await button(page, 'Versus').click();
    await start(page);
    await winMatch(page, isMobile);
    expect(await read(page, (w) => [w.winner, w.fighters[0].wins])).toEqual([0, 2]);
    await button(page, 'Rematch').click();
    await screenIs(page, 'playing');
    await inFight(page);
    expect(await read(page, (w) => [w.round, w.fighters[0].wins, w.fighters[1].hp === w.fighters[1].hpGhost])).toEqual([1, 0, true]);
    expect(errors).toEqual([]);
  });

  test('the ladder: three fights, an ending and a trophy', async ({ page, isMobile }) => {
    const errors = watchErrors(page);
    await prepare(page);
    await open(page);
    await start(page);
    const met: string[] = [];
    for (let fight = 1; fight <= 3; fight++) {
      met.push(await read(page, (w) => w.fighters[1].id));
      await set(page, 0, { wins: 1 }); // the last round of each one is enough
      await winRound(page, isMobile);
      if (fight === 3) break;
      await expect(stage(page)).toHaveAttribute('data-screen', 'result', { timeout: 15_000 });
      await button(page, 'Next fight').click();
      await screenIs(page, 'playing');
      await inFight(page);
    }
    expect(new Set(met).size).toBe(3);
    expect(met).not.toContain('adam');
    await expect(stage(page)).toHaveAttribute('data-screen', 'done', { timeout: 15_000 });
    await expect(stage(page)).toContainText('All three are down');
    await expect.poll(() => page.evaluate(() => localStorage.getItem('adam_os_trophies_v1'))).toContain('fighter');
    expect(errors).toEqual([]);
  });

  test('it stands still while minimised, and when something else has the focus', async ({ page, isMobile }) => {
    await prepare(page);
    await open(page);
    await start(page);
    const still = async () => {
      await screenIs(page, 'paused');
      const at = await read(page, (w) => w.time);
      await page.waitForTimeout(250);
      expect(await read(page, (w) => w.time)).toBe(at);
    };
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await still();
    await button(page, 'Resume').click();
    await screenIs(page, 'playing');
    await expect.poll(() => read(page, (w) => w.time)).toBeGreaterThan(await read(page, (w) => w.time));
    if (isMobile) return;
    await page.getByRole('dialog', { name: 'Fight.exe' }).getByRole('button', { name: 'Minimize window' }).click();
    await still();
  });

  test('blocking takes the sting out, and at the right moment all of it', async ({ page, isMobile }) => {
    test.skip(isMobile, 'two keyboards worth of keys');
    await prepare(page);
    await open(page);
    await twoPlayers(page);
    await start(page);
    const free = { state: 'idle', stun: 0 } as const;
    const right = () => read(page, (w) => ({ hp: w.fighters[1].hp, guard: w.fighters[1].guard, state: w.fighters[1].state, charge: w.fighters[1].charge }));
    const full = (await right()).hp;
    await page.keyboard.down('Semicolon');
    await expect.poll(async () => (await right()).state).toBe('block');
    await page.waitForTimeout(250); // far too early to be perfect
    await faceOff(page, { state: 'block' });
    await page.keyboard.press('KeyG', { delay: 60 });
    await expect.poll(async () => (await right()).hp).toBeLessThan(full);
    const after = await right();
    expect(full - after.hp).toBeLessThan(25);
    expect(after.guard).toBeLessThan(100);
    await page.keyboard.up('Semicolon');
    // Now in the last moment. Seven steps are too few for a test runner's reflexes, so the page itself watches the attack and presses the key.
    const perfect = await canvas(page).evaluate(
      (el: FightCanvas, start) =>
        new Promise<{ lost: number; charge: number }>((done, fail) => {
          const key = (type: string, code: string) => (document.activeElement ?? window).dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true, cancelable: true }));
          const [a, b] = el.world!.fighters;
          Object.assign(a, { x: start.mid - 18, y: 0, vx: 0, state: 'idle', stun: 0, move: null, t: 0 });
          Object.assign(b, { x: start.mid + 18, y: 0, vx: 0, state: 'idle', stun: 0, move: null, t: 0, guard: 100, charge: 0 });
          const hp = b.hp;
          let pressed = false;
          let frames = 0;
          key('keydown', 'KeyG');
          const look = () => {
            const [att, def] = el.world!.fighters;
            if (++frames > 600) return fail(new Error('nothing came'));
            if (!pressed && att.state === 'attack' && att.t >= start.when) {
              pressed = true;
              key('keydown', 'Semicolon');
            }
            if (pressed && (def.charge > 0 || def.hp < hp)) {
              key('keyup', 'KeyG');
              key('keyup', 'Semicolon');
              return done({ lost: hp - def.hp, charge: def.charge });
            }
            requestAnimationFrame(look);
          };
          requestAnimationFrame(look);
        }),
      { mid: RULES.STAGE_W / 2, when: ROSTER.adam.moves.heavy.hits[0].from - 4 }
    );
    expect(perfect.lost).toBe(0);
    expect(perfect.charge).toBeGreaterThanOrEqual(12);
  });

  test('charging fills the meter, holding on gives an Overclock', async ({ page, isMobile }) => {
    const errors = watchErrors(page);
    await prepare(page);
    await open(page);
    await start(page);
    const me = () => read(page, (w) => ({ charge: w.fighters[0].charge, over: w.fighters[0].over, state: w.fighters[0].state }));
    // The other one is kept busy, far away.
    const calm = () => set(page, 1, { x: RULES.STAGE_W / 2 + 100, state: 'hurt', stun: 600, t: 0 });
    await set(page, 0, { charge: 0, x: RULES.STAGE_W / 2 - 100 });
    await calm();
    const hold = isMobile ? await holdStick(page, 0, 1) : (await page.keyboard.down('KeyS'), () => page.keyboard.up('KeyS'));
    await expect.poll(async () => (await me()).charge).toBeGreaterThan(5);
    await set(page, 0, { charge: 99 });
    await calm();
    await expect.poll(async () => (await me()).over, { timeout: 10_000 }).toBeGreaterThan(0);
    await hold();
    expect((await me()).charge).toBeLessThan(50);
    expect(errors).toEqual([]);
  });

  test('a full meter pays for a super', async ({ page, isMobile }) => {
    const errors = watchErrors(page);
    await prepare(page);
    await open(page);
    await start(page);
    const full = await read(page, (w) => w.fighters[1].hp);
    await expect(async () => {
      await set(page, 0, { charge: 100 });
      await faceOff(page, { stun: 200 });
      if (isMobile) await stage(page).locator('[data-pad="super"]').tap();
      else await press(page, 'KeyI');
      await expect.poll(() => read(page, (w) => w.fighters[0].move), { timeout: 700, intervals: [40] }).toBe('super');
    }).toPass({ timeout: 15_000 });
    await expect.poll(() => read(page, (w) => w.fighters[1].hp), { timeout: 10_000 }).toBeLessThan(full - 100);
    expect(await read(page, (w) => w.fighters[0].charge)).toBeLessThan(100);
    expect(errors).toEqual([]);
  });

  test('two on one keyboard, at the same time', async ({ page, isMobile }) => {
    test.skip(isMobile, 'needs a keyboard');
    await prepare(page);
    await open(page);
    await twoPlayers(page);
    await expect(stage(page)).toHaveAttribute('data-mode', 'versus');
    await start(page);
    const x = () => read(page, (w) => w.fighters.map((f) => f.x));
    const [left, right] = await x();
    await page.keyboard.down('KeyD');
    await page.keyboard.down('ArrowLeft');
    await expect.poll(async () => { const [a, b] = await x(); return a > left + 5 && b < right - 5; }).toBe(true);
    await page.keyboard.up('KeyD');
    await page.keyboard.up('ArrowLeft');
    // The right one hits the left one.
    await expect(async () => {
      await faceOff(page, { state: 'idle', stun: 0 });
      await press(page, 'KeyK');
      await expect.poll(() => read(page, (w) => w.fighters[0].hp), { timeout: 700, intervals: [50] }).toBeLessThan(1000);
    }).toPass({ timeout: 10_000 });
  });

  test('two thumbs: one walks, one hits', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'touch only');
    const errors = watchErrors(page);
    await prepare(page);
    await open(page);
    await start(page);
    for (const name of ['light', 'heavy', 'block', 'dash', 'shot', 'super']) {
      const box = (await stage(page).locator(`[data-pad="${name}"]`).boundingBox())!;
      expect(Math.min(box.width, box.height), name).toBeGreaterThanOrEqual(44);
      expect(box.x + box.width, name).toBeLessThanOrEqual(page.viewportSize()!.width);
    }
    await set(page, 1, { x: RULES.STAGE_W / 2 + 110, state: 'hurt', stun: 600, t: 0 });
    const from = await read(page, (w) => w.fighters[0].x);
    const release = await holdStick(page, 1, 0, 'block');
    // Both fingers count: he holds the direction and the block at once.
    await expect.poll(() => read(page, (w) => [w.fighters[0].pad.right, w.fighters[0].pad.block])).toEqual([true, true]);
    await release();
    await expect.poll(() => read(page, (w) => Object.values(w.fighters[0].pad).some(Boolean))).toBe(false);
    const stop = await holdStick(page, 1, 0);
    await expect.poll(() => read(page, (w) => w.fighters[0].x)).toBeGreaterThan(from + 5);
    await stop();
    await noSideScroll(page);
    expect(errors).toEqual([]);
  });

  test('a finger the browser forgot to lift does not jam the button', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'touch only');
    await prepare(page);
    await open(page);
    await start(page);
    // Down, and never up.
    await stage(page).locator('[data-pad="light"]').evaluate((el) => {
      const b = el.getBoundingClientRect();
      const at = { clientX: b.x + b.width / 2, clientY: b.y + b.height / 2, bubbles: true, cancelable: true };
      el.dispatchEvent(new PointerEvent('pointerdown', { ...at, pointerId: 77, pointerType: 'touch', isPrimary: true }));
    });
    await expect.poll(() => read(page, (w) => w.fighters[0].pad.light)).toBe(true);
    const full = await read(page, (w) => w.fighters[1].hp);
    await page.waitForTimeout(900);
    await hitUntil(page, isMobile, {}, () => read(page, (w) => w.fighters[1].hp).then((hp) => hp < full));
    await expect.poll(() => read(page, (w) => w.fighters[0].pad.light)).toBe(false);
  });

  test('turning the phone fills the screen and keeps the fight', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'touch only');
    const errors = watchErrors(page);
    await prepare(page);
    await open(page);
    await start(page);
    const size = page.viewportSize()!;
    const at = await read(page, (w) => w.time);
    await turnPhone(page, { width: size.height, height: size.width });
    await expect(stage(page)).toHaveAttribute('data-full', 'true');
    await expect.poll(async () => { const b = (await stage(page).boundingBox())!; return [b.width, b.height]; }).toEqual([size.height, size.width]);
    await turnPhone(page, size);
    await expect(stage(page)).toHaveAttribute('data-full', 'false');
    expect(await read(page, (w) => w.time)).toBeGreaterThanOrEqual(at);
    await noSideScroll(page);
    expect(errors).toEqual([]);
  });

  test('nothing of a first visit lies on the ring', async ({ page, isMobile }) => {
    test.skip(isMobile, 'a phone shows the game before anything else can cover it');
    await prepare(page, { tour: true });
    await page.addInitScript(() => localStorage.removeItem('adam_os_muted'));
    await page.goto('/');
    const sound = page.locator('[data-sound-toast]');
    await expect(sound).toBeVisible({ timeout: 15_000 });
    await openIcon(page, isMobile);
    await screenIs(page, 'menu');
    await expect(sound).toBeHidden();
    // It was not an answer: the question is back once he leaves.
    await page.keyboard.press('Escape');
    await expect(sound).toBeVisible();
    await sound.getByRole('button').last().click();
    const offer = page.getByRole('dialog', { name: 'New here?' });
    await expect(offer).toBeVisible({ timeout: 15_000 });
    await openIcon(page, isMobile);
    await screenIs(page, 'menu');
    await expect(offer).toBeHidden();
  });

  test('on a small screen the whole window is there, and so are the keys', async ({ page, isMobile }) => {
    test.skip(isMobile, 'phones have no windows');
    await page.setViewportSize({ width: 1024, height: 768 });
    await prepare(page);
    await open(page);
    const box = () => page.getByRole('dialog', { name: 'Fight.exe' }).boundingBox();
    await expect.poll(async () => { const b = (await box())!; return b.x >= 0 && b.x + b.width <= 1024 && b.y + b.height <= 768; }).toBe(true);
    await expect(stage(page)).toContainText('Charge (hold)');
    // The menu goes down to the edge here, but the corner still resizes the window.
    const from = (await box())!;
    await page.mouse.move(from.x + from.width - 6, from.y + from.height - 6);
    await page.mouse.down();
    await page.mouse.move(from.x + from.width - 106, from.y + from.height - 66, { steps: 4 });
    await page.mouse.up();
    await expect.poll(async () => (await box())!.width).toBeLessThan(from.width - 50);
  });

  test('the whole menu fits a phone whose browser shows its bars', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phones only');
    await prepare(page, { storage: { adam_os_fight: { mode: 'versus' } } });
    for (const size of [{ width: 390, height: 664 }, { width: 360, height: 640 }]) {
      await page.setViewportSize(size);
      await open(page);
      const [last, main] = await Promise.all([stage(page).locator('[data-side="1"] [data-pick="null"]').boundingBox(), button(page, 'Fight').boundingBox()]);
      expect(last!.y + last!.height, `${size.width}`).toBeLessThanOrEqual(main!.y);
      expect(main!.y + main!.height).toBeLessThanOrEqual(size.height);
      await noSideScroll(page);
    }
  });

  test('a very small phone gives a fight the whole screen, and gets it back', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phones only');
    const errors = watchErrors(page);
    await prepare(page);
    await page.setViewportSize({ width: 375, height: 553 });
    await open(page);
    // The pixels of a phone with a 2x screen: whole ones only leave room for a stamp.
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 375, height: 553, deviceScaleFactor: 2, mobile: true });
    const high = async () => (await canvas(page).boundingBox())!.height;
    await expect.poll(high).toBeLessThan(140);
    await button(page, 'Fight').tap();
    await screenIs(page, 'playing');
    await expect(stage(page)).toHaveAttribute('data-full', 'true');
    await expect.poll(high).toBeGreaterThanOrEqual(200);
    await inFight(page);
    const pad = (await stage(page).locator('[data-pad="block"]').boundingBox())!;
    expect(pad.y + pad.height).toBeLessThanOrEqual(553);
    await button(page, 'Pause').tap();
    await button(page, 'Menu').tap();
    await screenIs(page, 'menu');
    await expect(stage(page)).toHaveAttribute('data-full', 'false');
    // On its side it keeps the whole screen, also from the menu into the next fight.
    const turn = (width: number, height: number) => cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: true });
    await button(page, 'Fight').tap();
    await screenIs(page, 'playing');
    await turn(553, 375);
    await screenIs(page, 'paused');
    await button(page, 'Menu').tap();
    await screenIs(page, 'menu');
    await expect(stage(page)).toHaveAttribute('data-full', 'true');
    await button(page, 'Fight').tap();
    await screenIs(page, 'playing');
    await expect.poll(high).toBeGreaterThanOrEqual(200);
    await turn(375, 553);
    await expect(stage(page)).toHaveAttribute('data-full', 'false');
    await noSideScroll(page);
    expect(errors).toEqual([]);
  });

  test('a small phone on its side gets a big picture', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'touch only');
    await prepare(page);
    await open(page);
    await turnPhone(page, { width: 640, height: 360 });
    await expect(stage(page)).toHaveAttribute('data-full', 'true');
    for (const name of ['Fight', 'Ladder', 'Hard']) {
      const b = (await button(page, name).boundingBox())!;
      expect(b.x >= 0 && b.y >= 0 && b.x + b.width <= 640 && b.y + b.height <= 360, name).toBe(true);
    }
    await start(page);
    await expect.poll(async () => (await canvas(page).boundingBox())!.width).toBeGreaterThan(450);
    const light = (await stage(page).locator('[data-pad="light"]').boundingBox())!;
    expect(light.y + light.height).toBeLessThanOrEqual(360);
  });

  test('a ladder counts as its easiest fight, and a sudden death counts as a round', async ({ isMobile }) => {
    test.skip(isMobile, 'the same rules on every screen');
    const each = <T,>(v: T) => ({ adam: v, spider: v, watchdog: v, null: v });
    let save: Save = { mode: 'ladder', skill: 'hard', me: 'adam', foe: 'spider', friend: false, rung: each(0), low: each(null), cleared: each(null), wins: 0 };
    const climb = (...skills: Save['skill'][]) => skills.map((skill) => {
      const after = won({ ...save, skill }, 'ladder', 'adam');
      save = after.save;
      return after.done;
    });
    expect(climb('hard', 'easy', 'hard')).toEqual([null, null, 'easy']);
    expect(climb('hard', 'hard', 'hard')).toEqual([null, null, 'hard']);
    expect(climb('normal', 'normal', 'normal')).toEqual([null, null, 'normal']);
    expect(save.cleared.adam).toBe('hard');
    const world = (sudden: boolean, winner: 0 | 1 | null) => ({ sudden, winner, fighters: [{ wins: 2 }, { wins: 2 }] }) as unknown as World;
    expect([scoreOf(world(true, 1)), scoreOf(world(true, null))]).toEqual([[2, 3], [2, 2]]);
  });

  test('its mute button is the one of the whole OS', async ({ page }) => {
    await prepare(page);
    await open(page);
    const muted = () => page.evaluate(() => localStorage.getItem('adam_os_muted'));
    await button(page, 'Turn sound on').click();
    await expect.poll(muted).toBe('false');
    await button(page, 'Mute').click();
    await expect.poll(muted).toBe('true');
    await expect(button(page, 'Turn sound on')).toBeVisible();
  });

  test('the controls are one dialog away', async ({ page, isMobile }) => {
    await prepare(page);
    await open(page);
    await button(page, 'Controls').click();
    const help = page.getByRole('dialog', { name: 'Controls' });
    await expect(help).toBeVisible();
    await expect(help).toContainText('Tap Light three times for a combo.');
    // Tab goes round inside it.
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      expect(await help.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(help).toBeHidden();
    // Escape closed the dialog, not the game.
    await screenIs(page, 'menu');
    if (!isMobile) await expect(button(page, 'Controls')).toBeFocused();
  });

  test('Escape pauses before it closes', async ({ page, isMobile }) => {
    test.skip(isMobile, 'needs a keyboard');
    await prepare(page);
    await open(page);
    await start(page);
    await page.keyboard.press('Escape');
    await screenIs(page, 'paused');
    await expect(page.getByRole('dialog', { name: 'Fight.exe' })).toBeVisible();
  });

  test('in Arabic', async ({ page }) => {
    const ar = TEXT.ar;
    const errors = watchErrors(page);
    await prepare(page, { lang: 'ar' });
    await open(page);
    const win = page.getByRole('dialog', { name: 'النزال.exe' });
    await expect(win).toBeVisible();
    await expect(win).toContainText(ar.about.adam);
    await noSideScroll(page);
    await button(page, ar.fight).click();
    await screenIs(page, 'playing');
    await inFight(page);
    await expect(win).toContainText(ar.names.adam);
    await expect(win).toContainText(ar.names.spider);
    // Player 1 stays on the left.
    const [one, two] = await Promise.all([0, 1].map((i) => stage(page).locator(`[data-bar="hp-${i}"]`).boundingBox()));
    expect(one!.x).toBeLessThan(two!.x);
    expect(await canvas(page).evaluate((el) => getComputedStyle(el).direction)).toBe('ltr');
    await noSideScroll(page);
    const inner = await win.evaluate((el) => Array.from(el.querySelectorAll('.overflow-auto')).some((n) => n.scrollWidth > n.clientWidth + 1));
    expect(inner).toBe(false);
    expect(errors).toEqual([]);
  });

  test('draws one art pixel on a whole number of screen pixels', async ({ page }) => {
    await prepare(page);
    await open(page);
    await start(page);
    const { across, down, height } = await canvas(page).evaluate((el: HTMLCanvasElement) => {
      const r = el.getBoundingClientRect();
      return { across: (r.width * devicePixelRatio) / el.width, down: (r.height * devicePixelRatio) / el.height, height: el.height };
    });
    expect(height).toBe(216);
    expect(Math.abs(across - Math.round(across))).toBeLessThan(0.03);
    expect(Math.abs(across - down)).toBeLessThan(0.03);
  });
});

test.describe('Fight.exe with motion on', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } });

  test('runs at its own speed, supers and all', async ({ page, isMobile }) => {
    const errors = watchErrors(page);
    await prepare(page);
    await open(page);
    await start(page);
    const [from, at] = await read(page, (w) => [w.time, performance.now()]);
    const full = await read(page, (w) => w.fighters[1].hp);
    await hitUntil(page, isMobile, {}, () => read(page, (w) => w.fighters[1].hp).then((hp) => hp < full));
    await set(page, 0, { charge: 100 });
    await expect(async () => {
      await faceOff(page, { stun: 200 });
      if (isMobile) await stage(page).locator('[data-pad="super"]').tap();
      else await press(page, 'KeyI');
      await expect.poll(() => read(page, (w) => w.fighters[0].move), { timeout: 700, intervals: [40] }).toBe('super');
    }).toPass({ timeout: 15_000 });
    // 60 steps a second and never more, whatever the screen does.
    const [to, end] = await read(page, (w) => [w.time, performance.now()]);
    // Less is allowed: a busy computer drops time instead of rushing after it. But it must be a fight, not a slide show.
    expect(to - from).toBeGreaterThan(((end - at) / 1000) * 20);
    expect(to - from).toBeLessThanOrEqual(((end - at) / 1000) * 60 + 6);
    expect(errors).toEqual([]);
  });
});
