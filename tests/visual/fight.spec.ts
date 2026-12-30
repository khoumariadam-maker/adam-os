import { test, expect, type Page } from '@playwright/test';
import { ladderOf, placesOf, RUNGS, scoreOf, won, type Save } from '../../src/components/fight/save';
import { TEXT } from '../../src/components/fight/text';
import { ROSTER } from '../../src/lib/games/fight/roster';
import { FIGHTER_IDS, MOVE_IDS, RULES, STAGE_IDS, type Fighter, type FighterId, type World } from '../../src/lib/games/fight/types';
import { bar, button, canvas, dummy, faceOff, Hands, hurry, inFight, open, pad, press, read, screenIs, set, square, stage, start, twoPlayers, type FightCanvas } from './fight-kit';
import { noSideScroll, prepare, turnPhone, watchErrors } from './helpers';

// Fight.exe as a program: how it opens, its menu, its rounds, its screens and what it remembers. The moves have a file of
// their own, fight-moves.spec.ts. Played with real keys and real fingers (see fight-kit.ts).

const openIcon = async (page: Page, isMobile: boolean) => {
  const icon = page.locator('[data-icon-id="fight"]');
  if (isMobile) await icon.tap();
  else await icon.dblclick();
};

const lightHit = (page: Page, isMobile: boolean) => (isMobile ? pad(page, 'light').tap() : press(page, 'KeyJ'));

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
    await expect(bar(page, 'hp-1')).toBeVisible();
    // The round clock: drawn, and in words for a screen reader.
    await expect(stage(page).locator('[data-hud="digits"]')).toBeVisible();
    await expect.poll(async () => Number(await stage(page).locator('[data-hud="clock"]').textContent())).toBeLessThan(RULES.ROUND_TIME / 60);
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

  test('the ladder: five fights, each in its place, an ending and a trophy', async ({ page, isMobile }) => {
    test.setTimeout(90_000);
    const errors = watchErrors(page);
    await prepare(page);
    await open(page);
    const met: Array<[string, string | undefined]> = [];
    for (let fight = 1; fight <= RUNGS; fight++) {
      await button(page, fight === 1 ? 'Fight' : 'Next fight').click();
      await screenIs(page, 'playing');
      await dummy(page);
      met.push(await read(page, (w) => [w.fighters[1].id, w.opts.stage] as [string, string | undefined]));
      // The rival is the last one, and he starts with a full meter.
      const rival = await read(page, (w) => w.fighters[1].charge === 100);
      expect(rival).toBe(fight === RUNGS);
      await hurry(page);
      // The trophy has to be seen on a phone that lies on its side, too: there the game covers the whole page.
      if (fight === RUNGS && isMobile) {
        const size = page.viewportSize()!;
        await turnPhone(page, { width: size.height, height: size.width });
        await expect(stage(page)).toHaveAttribute('data-full', 'true');
        await screenIs(page, 'paused');
        await button(page, 'Resume').tap();
        await screenIs(page, 'playing');
      }
      await set(page, 0, { wins: 1 }); // the last round of each one is enough
      await winRound(page, isMobile);
      if (fight === RUNGS) break;
      await screenIs(page, 'result', 15_000);
      await expect(stage(page)).toContainText(TEXT.en.ladderStep(fight, RUNGS));
      await expect(stage(page)).toContainText(TEXT.en.stages[placesOf('adam')[fight]]);
    }
    const places = placesOf('adam');
    expect(met).toEqual(ladderOf('adam').map((id, i) => [id, places[i]]));
    expect(new Set(met.map(([id]) => id)).size).toBe(5);
    if (isMobile) {
      const trophy = page.locator('p', { hasText: 'Last process running' });
      await expect(trophy).toBeVisible({ timeout: 15_000 });
      // Really on top: a finger that could touch it would touch it, and not the game.
      const top = await trophy.evaluate((el) => {
        el.style.pointerEvents = 'auto';
        const b = el.getBoundingClientRect();
        const at = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
        return el.contains(at) ? 'the trophy' : at?.outerHTML.slice(0, 300);
      });
      expect(top).toBe('the trophy');
    }
    await screenIs(page, 'done', 15_000);
    await expect(stage(page)).toContainText('All five are down');
    await expect(stage(page)).toContainText(TEXT.en.endings.adam);
    await expect.poll(() => page.evaluate(() => localStorage.getItem('adam_os_trophies_v1'))).toContain('fighter');
    expect(errors).toEqual([]);
  });

  test('whoever pauses right after the last blow of a ladder still sees its ending', async ({ page, isMobile }) => {
    await prepare(page, { storage: { adam_os_fight: { mode: 'ladder', me: 'ping', rung: { ping: RUNGS - 1 } } } });
    await open(page);
    await button(page, 'Fight').click();
    await screenIs(page, 'playing');
    await dummy(page);
    await hurry(page);
    await set(page, 0, { wins: 1 });
    await winRound(page, isMobile);
    await expect.poll(() => read(page, (w) => w.phase)).toBe('over');
    await button(page, 'Pause').click();
    await screenIs(page, 'paused');
    await button(page, 'Menu').click();
    await screenIs(page, 'done');
    await expect(stage(page)).toContainText(TEXT.en.endings.ping);
    await button(page, 'Menu').click();
    await screenIs(page, 'menu');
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
            // Let go early: held, it would become the smash.
            if (att.state === 'attack' && att.t > 0) key('keyup', 'KeyG');
            if (!pressed && att.state === 'attack' && att.t >= start.when) {
              pressed = true;
              key('keydown', 'Semicolon');
            }
            if (pressed && (def.charge > 0 || def.hp < hp)) {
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
    const me = () => read(page, (w) => ({ charge: w.fighters[0].charge, form: w.fighters[0].form }));
    // The other one stands far away and does nothing.
    await dummy(page);
    await square(page, { gap: 200, me: { charge: 0 } });
    const hands = new Hands(page, isMobile);
    await hands.hold('charge');
    await expect.poll(async () => (await me()).charge).toBeGreaterThan(5);
    await set(page, 0, { charge: 99 });
    await expect.poll(async () => (await me()).form, { timeout: 10_000 }).toBe(true);
    await hands.rest();
    await expect(bar(page, 'charge-0')).toHaveAttribute('data-tone', 'over');
    expect(errors).toEqual([]);
  });

  test('a full meter pays for a super', async ({ page, isMobile }) => {
    const errors = watchErrors(page);
    await prepare(page);
    await open(page);
    await start(page);
    await dummy(page);
    const full = await read(page, (w) => w.fighters[1].hp);
    await expect(async () => {
      await set(page, 0, { charge: 100 });
      await faceOff(page, { stun: 200 });
      if (isMobile) await pad(page, 'super').tap();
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
      await expect.poll(() => read(page, (w) => w.fighters[0].hp), { timeout: 700, intervals: [50] }).toBeLessThan(ROSTER.adam.health);
    }).toPass({ timeout: 10_000 });
  });

  test('the bar under the fight shows every key, of one player and of two', async ({ page, isMobile }) => {
    test.skip(isMobile, 'needs a keyboard');
    await prepare(page);
    await open(page);
    /** The keys that can really be read: nothing around them cuts them off. */
    const caps = () => stage(page).locator('[data-keys] kbd').evaluateAll((all) => all.filter((k) => {
      const b = k.getBoundingClientRect();
      for (let up = k.parentElement; up; up = up.parentElement) {
        const box = up.getBoundingClientRect();
        if (getComputedStyle(up).overflow !== 'visible' && (b.left < box.left || b.right > box.right || b.top < box.top || b.bottom > box.bottom)) return false;
      }
      return b.width > 0;
    }).map((k) => k.textContent));
    for (const width of [1440, 1366]) {
      await page.setViewportSize({ width, height: width === 1440 ? 900 : 768 });
      await start(page);
      await expect.poll(caps).toEqual(['A', 'D', 'W', 'J', 'K', 'L', 'U', 'I', 'Space', 'S']);
      await button(page, 'Pause').click();
      await button(page, 'Menu').click();
    }
    await twoPlayers(page);
    await start(page);
    await expect.poll(caps).toEqual(['A', 'D', '←', '→', 'F', 'K', 'G', 'L', 'H', ';', 'R', 'I', 'T', 'O']);
  });

  test('two thumbs: one walks, one hits', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'touch only');
    const errors = watchErrors(page);
    await prepare(page);
    await open(page);
    await start(page);
    for (const name of ['light', 'heavy', 'block', 'dash', 'shot', 'super']) {
      const box = (await pad(page, name).boundingBox())!;
      expect(Math.min(box.width, box.height), name).toBeGreaterThanOrEqual(44);
      expect(box.x + box.width, name).toBeLessThanOrEqual(page.viewportSize()!.width);
    }
    await dummy(page);
    await square(page, { gap: 200 });
    const from = await read(page, (w) => w.fighters[0].x);
    const hands = new Hands(page, true);
    await hands.hold('right');
    await hands.hold('block');
    // Both fingers count: he holds the direction and the block at once.
    await expect.poll(() => read(page, (w) => [w.fighters[0].pad.right, w.fighters[0].pad.block])).toEqual([true, true]);
    await hands.rest();
    await expect.poll(() => read(page, (w) => Object.values(w.fighters[0].pad).some(Boolean))).toBe(false);
    await hands.hold('right');
    await expect.poll(() => read(page, (w) => w.fighters[0].x)).toBeGreaterThan(from + 5);
    await hands.rest();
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

  test('turning a tablet keeps the whole window in sight, and the fight waits', async ({ page, isMobile }) => {
    test.skip(isMobile, 'phones have no windows');
    await page.setViewportSize({ width: 1180, height: 820 });
    await prepare(page);
    await open(page);
    await start(page);
    const inside = async (width: number, height: number) => {
      const b = (await page.getByRole('dialog', { name: 'Fight.exe' }).boundingBox())!;
      return b.x >= 0 && b.y >= 0 && b.x + b.width <= width && b.y + b.height <= height;
    };
    await page.setViewportSize({ width: 820, height: 1180 });
    await expect.poll(() => inside(820, 1180)).toBe(true);
    await screenIs(page, 'paused');
    await button(page, 'Resume').click();
    await screenIs(page, 'playing');
    // A browser window that only gets smaller interrupts nobody.
    await page.setViewportSize({ width: 800, height: 1000 });
    await expect.poll(() => inside(800, 1000)).toBe(true);
    await screenIs(page, 'playing');
  });

  test('the whole menu fits a phone whose browser shows its bars', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phones only');
    await prepare(page);
    for (const size of [{ width: 390, height: 664 }, { width: 360, height: 640 }]) {
      await page.setViewportSize(size);
      await open(page);
      // The longest menu is that of Versus: twice eight faces, and the places. The ladder has the five who wait.
      for (const [mode, last] of [['Ladder', '[data-side="1"] li:last-child'], ['Versus', '[data-stage="random"]']]) {
        await button(page, mode).tap();
        const main = (await button(page, 'Fight').boundingBox())!;
        for (const what of ['[data-pick="cron"]', last, ...(mode === 'Versus' ? ['[data-side="1"] [data-pick="cron"]'] : [])]) {
          const b = (await stage(page).locator(what).first().boundingBox())!;
          expect(b.y + b.height, `${size.width} ${mode} ${what}`).toBeLessThan(main.y + 0.5); // half a pixel: rows of text have broken heights
        }
        expect(main.y + main.height).toBeLessThanOrEqual(size.height);
        await noSideScroll(page);
      }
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

  test('full screen on an upright phone says that sideways is bigger', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phones only');
    await prepare(page);
    await open(page);
    await button(page, 'Full screen').tap();
    await expect(stage(page)).toHaveAttribute('data-full', 'true');
    await start(page);
    await expect(stage(page)).toContainText(TEXT.en.turn);
  });

  test('a small phone on its side gets a big picture', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'touch only');
    await prepare(page);
    await open(page);
    await turnPhone(page, { width: 640, height: 360 });
    await expect(stage(page)).toHaveAttribute('data-full', 'true');
    await button(page, 'Versus').tap();
    const parts = [...['Fight', 'Ladder', 'Hard', 'Random'].map((name) => button(page, name)), stage(page).locator('[data-pick="cron"]').first(), stage(page).locator('[data-side="1"] [data-pick="cron"]')];
    for (const [i, part] of Array.from(parts.entries())) {
      const b = (await part.boundingBox())!;
      expect(b.x >= 0 && b.y >= 0 && b.x + b.width <= 640 && b.y + b.height <= 360, `part ${i}`).toBe(true);
    }
    await start(page);
    await expect.poll(async () => (await canvas(page).boundingBox())!.width).toBeGreaterThan(450);
    const light = (await stage(page).locator('[data-pad="light"]').boundingBox())!;
    expect(light.y + light.height).toBeLessThanOrEqual(360);
  });

  test('a ladder counts as its easiest fight, and a sudden death counts as a round', async ({ isMobile }) => {
    test.skip(isMobile, 'the same rules on every screen');
    const each = <T,>(v: T) => ({ adam: v, spider: v, watchdog: v, null: v, baud: v, ping: v, firewall: v, cron: v });
    let save: Save = { mode: 'ladder', skill: 'hard', me: 'adam', foe: 'spider', friend: false, rung: each(0), low: each(null), cleared: each(null), wins: 0, place: 'random', told: [] };
    const climb = (...skills: Save['skill'][]) => skills.map((skill) => {
      const after = won({ ...save, skill }, 'ladder', 'adam');
      save = after.save;
      return after.done;
    });
    const yet = [null, null, null, null];
    expect(climb('hard', 'hard', 'easy', 'hard', 'hard')).toEqual([...yet, 'easy']);
    expect(climb('hard', 'hard', 'hard', 'hard', 'hard')).toEqual([...yet, 'hard']);
    expect(climb('normal', 'normal', 'normal', 'normal', 'normal')).toEqual([...yet, 'normal']);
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

  test('how to play is one dialog away', async ({ page, isMobile }) => {
    await prepare(page);
    await open(page);
    await button(page, 'Controls').click();
    const help = page.getByRole('dialog', { name: 'How to play' });
    await expect(help).toBeVisible();
    const tab = (name: string) => help.getByRole('tab', { name, exact: true });
    await expect(tab('Controls')).toHaveAttribute('aria-selected', 'true');
    for (const { name, how } of Object.values(TEXT.en.tricks)) await expect(help).toContainText(`${name}. ${how}`);
    if (isMobile) for (const tip of TEXT.en.touchTips) await expect(help).toContainText(tip);
    else for (const key of ['A', 'D', 'J', 'K', 'Space', '←', ';']) await expect(help.locator('table')).toContainText(key);
    // Tab goes round inside it.
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      expect(await help.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }
    // The arrows walk over the tabs.
    await tab('Controls').focus();
    await page.keyboard.press('ArrowRight');
    await expect(tab('Moves')).toHaveAttribute('aria-selected', 'true');
    await expect(tab('Moves')).toBeFocused();
    await expect(help.locator('[data-moves="adam"]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(help).toBeHidden();
    // Escape closed the dialog, not the game.
    await screenIs(page, 'menu');
    if (!isMobile) await expect(button(page, 'Controls')).toBeFocused();
    // The other button goes straight to the moves, and in the middle of a fight it pauses first.
    await start(page);
    if (isMobile || (await button(page, 'Moves').count())) await button(page, 'Moves').click();
    await screenIs(page, 'paused');
    await expect(tab('Moves')).toHaveAttribute('aria-selected', 'true');
  });

  for (const lang of ['en', 'ar'] as const) {
    test(`the move list knows 26 moves of all eight (${lang})`, async ({ page }) => {
      const ui = TEXT[lang];
      const errors = watchErrors(page);
      await prepare(page, { lang });
      await open(page);
      await button(page, ui.moveList).click();
      const help = page.getByRole('dialog', { name: ui.helpTitle });
      const faces = help.getByRole('group', { name: ui.whose });
      for (const id of FIGHTER_IDS) {
        await faces.getByRole('button', { name: ui.names[id], exact: true }).click();
        const list = help.locator(`[data-moves="${id}"]`);
        await expect(list.getByRole('heading', { name: ui.names[id], exact: true })).toBeVisible();
        const rows = await list.locator('[data-move]').evaluateAll((all) =>
          all.map((el) => ({ id: el.getAttribute('data-move')!, name: el.querySelector('b')!.textContent!.trim(), keys: el.firstElementChild!.textContent!.trim().length + el.firstElementChild!.querySelectorAll('svg').length, all: (el as HTMLElement).innerText }))
        );
        expect(rows.map((r) => r.id).sort()).toEqual([...MOVE_IDS].sort());
        for (const row of rows) {
          const what = `${id} ${row.id}: ${row.name}`;
          // A name of its own, in the language of the page, and the buttons for it.
          expect(row.name.length, what).toBeGreaterThan(1);
          expect(MOVE_IDS as string[], what).not.toContain(row.name);
          expect(row.name, what).toBe(ui.moves[id][row.id as (typeof MOVE_IDS)[number]]);
          if (lang === 'ar') expect(row.name, what).toMatch(/[\u0600-\u06ff]/);
          expect(row.keys, what).toBeGreaterThan(0);
          expect(row.all, what).not.toMatch(/undefined|null|NaN|\[object|\{\w+\}/);
        }
        expect(new Set(rows.map((r) => r.name)).size, id).toBe(26);
      }
      await noSideScroll(page);
      expect(errors).toEqual([]);
    });
  }

  test('each of the eight can be chosen, on either side', async ({ page, isMobile }) => {
    const errors = watchErrors(page);
    await prepare(page);
    await open(page);
    await button(page, 'Versus').click();
    const mine = (id: FighterId) => stage(page).locator(`[data-pick="${id}"]`).first();
    const his = (id: FighterId) => stage(page).locator(`[data-side="1"] [data-pick="${id}"]`);
    const ids = () => read(page, (w) => w.fighters.map((f) => f.id));
    for (const [i, id] of Array.from(FIGHTER_IDS.entries())) {
      const foe = FIGHTER_IDS[(i + 5) % 8];
      await mine(id).click();
      await his(foe).click();
      await expect(mine(id)).toHaveAttribute('aria-pressed', 'true');
      await expect(his(foe)).toHaveAttribute('aria-pressed', 'true');
      await expect(stage(page).locator('[data-pick][aria-pressed="true"]')).toHaveCount(2);
      // The two behind the menu are those two.
      await expect.poll(ids).toEqual([id, foe]);
      await expect(stage(page)).toContainText(TEXT.en.formOf(TEXT.en.forms[id]));
    }
    // Two of the new ones, all the way into a hit.
    await mine('ping').click();
    await his('firewall').click();
    await start(page);
    await dummy(page);
    expect(await ids()).toEqual(['ping', 'firewall']);
    await expect(bar(page, 'hp-0')).toHaveAttribute('aria-label', /Ping/);
    await expect(bar(page, 'hp-1')).toHaveAttribute('aria-label', /Firewall/);
    await hitUntil(page, isMobile, {}, () => read(page, (w) => w.fighters[1].hp).then((hp) => hp < ROSTER.firewall.health));
    expect(errors).toEqual([]);
  });

  test('the place can be chosen, or left to chance', async ({ page }) => {
    const errors = watchErrors(page);
    await prepare(page);
    await open(page);
    const now = () => read(page, (w) => w.opts.stage);
    const place = (id: string) => stage(page).locator(`[data-stage="${id}"]`);
    // The ladder has its own, so there is nothing to choose there.
    await expect(place('board')).toHaveCount(0);
    await expect(stage(page)).toContainText(TEXT.en.stages[placesOf('adam')[0]]);
    await button(page, 'Versus').click();
    await expect(place('random')).toHaveAttribute('aria-pressed', 'true');
    for (const id of STAGE_IDS) {
      await place(id).click();
      await expect(place(id)).toHaveAttribute('aria-pressed', 'true');
      await expect(place('random')).toHaveAttribute('aria-pressed', 'false');
      await expect.poll(now).toBe(id);
    }
    const fight = async () => {
      await button(page, 'Fight').click();
      await screenIs(page, 'playing');
      const at = await now();
      await button(page, 'Pause').click();
      await button(page, 'Menu').click();
      await screenIs(page, 'menu');
      return at;
    };
    expect([await fight(), await fight()]).toEqual(['psu', 'psu']);
    // By chance, but never twice in a row the same.
    await place('random').click();
    const met = [await fight(), await fight(), await fight()];
    expect(met.every((id) => STAGE_IDS.includes(id!))).toBe(true);
    expect(met[1]).not.toBe(met[0]);
    expect(met[2]).not.toBe(met[1]);
    expect(errors).toEqual([]);
  });

  test('a saved game of the first version is carried over', async ({ page, isMobile }) => {
    const errors = watchErrors(page);
    // What it wrote when there were four fighters and three fights.
    const four = <T,>(adam: T, spider: T, watchdog: T, nil: T) => ({ adam, spider, watchdog, null: nil });
    const old = { mode: 'ladder', skill: 'hard', me: 'watchdog', foe: 'null', friend: false, rung: four(2, 0, 1, 0), low: four('normal', null, 'hard', null), cleared: four(null, 'hard', null, null), wins: 7 };
    await prepare(page, { storage: { adam_os_fight: old } });
    await open(page);
    const mine = (id: FighterId) => stage(page).locator(`[data-pick="${id}"]`);
    await expect(mine('watchdog')).toHaveAttribute('aria-pressed', 'true');
    await expect(button(page, 'Hard')).toHaveAttribute('aria-pressed', 'true');
    await expect(stage(page)).toContainText('Fight 2 of 5');
    // Whoever has finished a ladder keeps the star.
    await expect(mine('spider')).toHaveAttribute('aria-label', TEXT.en.cleared('spider', 'Hard'));
    await mine('adam').click();
    await expect(stage(page)).toContainText('Fight 3 of 5');
    await start(page);
    await dummy(page);
    expect(await read(page, (w) => w.fighters[1].id)).toBe(ladderOf('adam')[2]);
    await set(page, 0, { wins: 1 });
    await winRound(page, isMobile);
    await screenIs(page, 'result', 15_000);
    const saved = (await page.evaluate(() => JSON.parse(localStorage.getItem('adam_os_fight')!))) as Save;
    expect([saved.wins, saved.rung.adam, saved.low.adam, saved.rung.watchdog, saved.cleared.spider]).toEqual([8, 3, 'normal', 1, 'hard']);
    expect(Object.keys(saved.rung).sort()).toEqual([...FIGHTER_IDS].sort());
    expect(errors).toEqual([]);
  });

  for (const [what, text] of [
    ['no JSON at all', '{"mode":"versus",'],
    ['wrong in every field', JSON.stringify({ mode: 'story', skill: 9, me: 'ryan', foe: null, friend: 'yes', place: 'moon', rung: { adam: 1e9, spider: -4, ping: 'x' }, low: 'easy', cleared: { adam: 'godlike' }, wins: 'many', told: 'charge' })],
    ['not even an object', '[1,2,3]'],
  ]) {
    test(`a broken saved game is repaired: ${what}`, async ({ page }) => {
      const errors = watchErrors(page);
      await prepare(page);
      await page.addInitScript((t) => localStorage.setItem('adam_os_fight', t), text);
      await open(page);
      await expect(stage(page)).toHaveAttribute('data-mode', 'ladder');
      await expect(stage(page).locator('[data-pick="adam"]')).toHaveAttribute('aria-pressed', 'true');
      await expect(button(page, 'Normal')).toHaveAttribute('aria-pressed', 'true');
      await expect(stage(page)).toContainText(/Fight [1-5] of 5/);
      // Any choice writes it down again, whole.
      await button(page, 'Easy').click();
      const saved = (await page.evaluate(() => JSON.parse(localStorage.getItem('adam_os_fight')!))) as Save;
      expect([saved.mode, saved.skill, saved.me, saved.foe, saved.friend, saved.place, saved.wins, saved.told]).toEqual(['ladder', 'easy', 'adam', 'spider', false, 'random', 0, []]);
      for (const id of FIGHTER_IDS) {
        expect(saved.rung[id]).toBeGreaterThanOrEqual(0);
        expect(saved.rung[id]).toBeLessThan(RUNGS);
        expect([saved.low[id], saved.cleared[id]]).toEqual([null, null]);
      }
      await start(page);
      expect(errors).toEqual([]);
    });
  }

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

  test('another size of the window leaves no old words over the fight', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the bar with the languages is under the game there');
    await prepare(page);
    await open(page);
    await button(page, 'Fight').click();
    await screenIs(page, 'playing');
    const caller = stage(page).locator('[data-hud="caller"]');
    await expect(caller).toBeVisible();
    await expect(caller).toHaveText(TEXT.en.roundN(1));
    await page.setViewportSize({ width: 1024, height: 700 });
    await expect(caller).toBeHidden();
    await expect(caller).toHaveText(TEXT.en.go, { timeout: 10_000 });
  });

  test('in Arabic, a rival who is a woman is called one', async ({ page }) => {
    const ar = TEXT.ar;
    await prepare(page, { lang: 'ar', storage: { adam_os_fight: { mode: 'ladder', me: 'ping' } } });
    await open(page);
    expect(ladderOf('ping')[RUNGS - 1]).toBe('baud');
    await expect(stage(page)).toContainText(ar.rival('baud'));
    expect(ar.rival('baud')).not.toBe(ar.rival('cron'));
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
      if (isMobile) await pad(page, 'super').tap();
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
