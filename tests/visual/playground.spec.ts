import { test, expect, Page } from '@playwright/test';
import { encodeCircuit } from '../../src/lib/circuit/share';
import { CHALLENGES } from '../../src/lib/circuit/challenges';
import { ROW_Z, colX, type RowId } from '../../src/lib/circuit/board';
import type { Part } from '../../src/lib/circuit/parts';
import { mailboxOpen } from '../../src/lib/message';
import type { StoredMessage } from '../../src/lib/message-shape';
import type { GameCanvas } from '../../src/components/threadline/useRun';
import { noSideScroll, prepare, turnPhone, watchErrors } from './helpers';

// The mascot's wardrobe, the message app, the three games and the Breadboard.exe workshop.

const APPS = [
  { id: 'spider', en: 'Spider.exe', ar: 'العنكبوت.exe' },
  { id: 'linebot', en: 'LineBot.exe', ar: 'متتبع الخط.exe' },
  { id: 'router', en: 'Router.exe', ar: 'الموصّل.exe' },
  { id: 'threadline', en: 'Threadline.exe', ar: 'الأرجوحة.exe' },
  { id: 'message', en: 'Message.exe', ar: 'رسالة.exe' },
  { id: 'breadboard', en: 'Breadboard.exe', ar: 'لوحة التجارب.exe' },
];

for (const app of APPS)
  for (const lang of ['en', 'ar'] as const)
    test(`${app.en} opens in ${lang}`, async ({ page }) => {
      const errors = watchErrors(page);
      await prepare(page, { lang });
      await page.goto(`/?open=${app.id}`);
      const win = page.getByRole('dialog', { name: app[lang] });
      await expect(win).toBeVisible();
      await expect(win.getByRole('button').nth(2)).toBeVisible();
      await noSideScroll(page);
      const inner = await win.evaluate((el) => Array.from(el.querySelectorAll('.overflow-auto')).some((n) => n.scrollWidth > n.clientWidth + 1));
      expect(inner).toBe(false);
      expect(errors).toEqual([]);
    });

test.describe('Message.exe', () => {
  const open = async (page: Page, status = 201) => {
    const sent: Array<Record<string, string>> = [];
    await page.route('**/api/message/**', async (route) => {
      sent.push(route.request().postDataJSON() as Record<string, string>);
      await route.fulfill({ status, json: status < 400 ? { ok: true } : { error: 'store' } });
    });
    await page.goto('/?open=message');
    return { sent, win: page.getByRole('dialog', { name: 'Message.exe' }) };
  };

  test('an anonymous message is tricked, then told the truth', async ({ page }) => {
    const errors = watchErrors(page);
    await prepare(page);
    const { sent, win } = await open(page);
    await win.getByRole('button', { name: 'Seal it' }).click();
    await expect(win.getByText('Write something first.')).toBeVisible();
    await win.getByLabel('Your message').fill('Nice spider!');
    // A name typed before choosing to be anonymous must not go along.
    await win.getByLabel('Your name').fill('Sara');
    await win.getByLabel(/Stay anonymous/).check();
    await win.getByRole('button', { name: 'Seal it' }).click();
    await expect(win.getByText('Nice spider!')).toBeVisible();
    await win.getByRole('button', { name: 'Send it anonymously' }).click();
    await expect(win.getByRole('status')).toHaveText('HA HA HA! I tricked you!', { timeout: 8_000 });
    await expect(win.getByRole('status')).toHaveText('I know EXACTLY who you are!', { timeout: 8_000 });
    await expect(win.getByRole('status')).toContainText('I have no idea who you are', { timeout: 8_000 });
    await expect(win.getByText('not found')).toBeVisible();
    expect(sent).toEqual(mailboxOpen ? [{ text: 'Nice spider!' }] : []);
    await win.getByRole('button', { name: 'Write another one' }).click();
    await expect(win.getByLabel('Your message')).toHaveValue('');
    await noSideScroll(page);
    expect(errors).toEqual([]);
  });

  test('closing in the middle of the trick still tells the truth', async ({ page }) => {
    await prepare(page);
    const { win } = await open(page);
    await win.getByLabel('Your message').fill('Hello');
    await win.getByLabel(/Stay anonymous/).check();
    await win.getByRole('button', { name: 'Seal it' }).click();
    await win.getByRole('button', { name: 'Send it anonymously' }).click();
    await expect(win.getByRole('button', { name: 'Wait, WHAT?!' })).toBeVisible({ timeout: 8_000 });
    await win.getByRole('button', { name: /^Close/ }).first().click();
    await expect(page.getByText('Relax, I was joking. I have no idea who you are!').first()).toBeAttached();
  });

  test('a signed message gets a thank you', async ({ page }) => {
    await prepare(page);
    const { sent, win } = await open(page);
    await win.getByLabel('Your message').fill('Hello');
    await win.getByRole('button', { name: 'Seal it' }).click();
    await expect(win.getByText('Add your name, or stay anonymous.')).toBeVisible();
    await win.getByLabel('Your name').fill('Sara');
    await win.getByRole('button', { name: 'Seal it' }).click();
    await win.getByRole('button', { name: 'Send it', exact: true }).click();
    await expect(win.getByRole('status')).toContainText('Got it, Sara!');
    expect(sent).toEqual(mailboxOpen ? [{ text: 'Hello', name: 'Sara' }] : []);
  });

  test('the inbox opens for Adam only', async ({ page }) => {
    test.skip(!mailboxOpen, 'there is no inbox until the mailbox is connected');
    const errors = watchErrors(page);
    await prepare(page);
    let kept: StoredMessage[] = [
      { id: 'b', at: Date.UTC(2026, 11, 22, 9), text: 'I loved the swinging game', name: 'Sara' },
      { id: 'a', at: Date.UTC(2026, 11, 21, 9), text: '<b>Hello</b> from nobody' },
    ];
    await page.route('**/api/message/**', async (route) => {
      const req = route.request();
      if (req.headers().authorization !== `Bearer ${encodeURIComponent('كلمة سر')}`) return route.fulfill({ status: 401, json: { error: 'password' } });
      if (req.method() === 'DELETE') kept = kept.filter((m) => m.id !== new URL(req.url()).searchParams.get('id'));
      return route.fulfill({ json: { messages: kept } });
    });
    await page.goto('/?open=message&item=inbox');
    const win = page.getByRole('dialog', { name: 'Message.exe' });
    await win.getByLabel('Password').fill('guess');
    await win.getByRole('button', { name: 'Open the inbox' }).click();
    await expect(win.getByRole('alert')).toContainText('Wrong password');
    await win.getByLabel('Password').fill('كلمة سر');
    await win.getByRole('button', { name: 'Open the inbox' }).click();
    await expect(win.getByRole('heading', { name: '2 messages' })).toBeVisible();
    // A message is only ever text, never markup.
    await expect(win.getByText('<b>Hello</b> from nobody')).toBeVisible();
    await expect(win.getByText('Anonymous')).toBeVisible();
    const last = win.getByRole('listitem').last();
    await last.getByRole('button', { name: 'Delete' }).click();
    await expect(win.getByRole('listitem')).toHaveCount(2);
    await last.getByRole('button', { name: 'Delete for good?' }).click();
    await expect(win.getByRole('heading', { name: '1 message' })).toBeVisible();
    await noSideScroll(page);
    // Closing the window locks it again.
    await win.getByRole('button', { name: /^Close/ }).first().click();
    expect(await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))).not.toContain('كلمة سر');
    expect(errors.filter((e) => !/401/.test(e))).toEqual([]);
  });

  test('a message that fails is kept', async ({ page }) => {
    test.skip(!mailboxOpen, 'nothing is sent until the mailbox is connected');
    await prepare(page);
    const { win } = await open(page, 502);
    await win.getByLabel('Your message').fill('Do not lose me');
    await win.getByLabel(/Stay anonymous/).check();
    await win.getByRole('button', { name: 'Seal it' }).click();
    await win.getByRole('button', { name: 'Send it anonymously' }).click();
    await expect(win.getByRole('alert')).toContainText('It did not go through');
    await win.getByRole('button', { name: 'Change it' }).click();
    await expect(win.getByLabel('Your message')).toHaveValue('Do not lose me');
  });
});

test.describe('Spider.exe', () => {
  test('every emote ends the way it began', async ({ page }) => {
    const errors = watchErrors(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await prepare(page);
    await page.goto('/?open=spider&item=emotes');
    const onStage = page.getByRole('dialog', { name: 'Spider.exe' }).locator('[data-anim]').first();
    for (const emote of ['drone', 'power-up', 'hammock', 'overclock', 'wave']) {
      await page.locator(`[data-emote="${emote}"]`).click();
      await expect(onStage).toHaveAttribute('data-anim', emote);
      // Start, middle and end are three runs in a row, and the last one stops.
      const runs = await onStage.evaluate((el) => getComputedStyle(el).animationIterationCount.split(', '));
      expect(runs).toHaveLength(3);
      expect(runs).not.toContain('infinite');
    }
    await expect(onStage).toHaveAttribute('data-anim', 'idle', { timeout: 12_000 });
    expect(errors).toEqual([]);
  });

  test('he makes room for a wide scene', async ({ page, isMobile }) => {
    test.skip(isMobile, 'an open app covers him on phones');
    const errors = watchErrors(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await prepare(page);
    await page.goto('/?open=spider&item=emotes');
    await page.locator('[data-emote="hammock"]').click();
    const sprite = page.locator('[data-mascot="spider"] [data-anim]').first();
    await expect(sprite).toHaveAttribute('data-anim', 'hammock', { timeout: 8_000 });
    const [left, right] = await sprite.evaluate((el) => [el.getBoundingClientRect().left, window.innerWidth - el.getBoundingClientRect().right]);
    expect(left).toBeGreaterThanOrEqual(-1);
    expect(right).toBeGreaterThanOrEqual(-1);
    expect(errors).toEqual([]);
  });

  test('a scene plays to its end and leaves him standing', async ({ page, isMobile }) => {
    const errors = watchErrors(page);
    await prepare(page);
    await page.goto('/?open=spider&item=emotes');
    await page.locator('[data-emote="basketball"]').click();
    const onStage = page.getByRole('dialog', { name: 'Spider.exe' }).locator('[data-anim]').first();
    await expect(onStage).toHaveAttribute('data-anim', 'basketball');
    if (!isMobile) {
      // On the desktop he plays it too, and the hoop opens toward the middle of the screen.
      const sprite = page.locator('[data-mascot="spider"] [data-anim]').first();
      await expect(sprite).toHaveAttribute('data-anim', 'basketball');
      const hoopInside = () =>
        sprite.evaluate((el) => {
          const r = el.getBoundingClientRect();
          let flipped = false;
          for (let n: Element | null = el; n; n = n.parentElement) if (new DOMMatrix(getComputedStyle(n).transform).a < 0) flipped = !flipped;
          // The backboard is 118 px into a 136 px frame.
          const hoop = r.left + r.width * (flipped ? 1 - 118 / 136 : 118 / 136);
          return hoop > 0 && hoop < window.innerWidth;
        });
      // Polled: with reduced motion he still has his old direction for the one frame in which he turns.
      await expect.poll(hoopInside, { timeout: 1_000 }).toBe(true);
      await expect(sprite).not.toHaveAttribute('data-anim', 'basketball', { timeout: 9_000 });
    }
    await expect(onStage).toHaveAttribute('data-anim', 'idle', { timeout: 9_000 });
    await noSideScroll(page);
    expect(errors).toEqual([]);
  });

  test('a skin is worn, remembered and recoloured in the browser', async ({ page }) => {
    const errors = watchErrors(page);
    await prepare(page);
    await page.goto('/?open=spider');
    const card = page.locator('[data-skin="pcb"]');
    await card.click();
    await expect(card).toHaveAttribute('aria-pressed', 'true');
    await page.goto('/?open=spider');
    await expect(page.locator('[data-skin="pcb"]')).toHaveAttribute('aria-pressed', 'true');
    // Skins are made on the device from the original art, so their images are blob: or data: URLs.
    await expect(page.locator('[data-skin="pcb"] [style*="blob:"], [data-skin="pcb"] img[src^="blob:"]').first()).toBeAttached();
    expect(errors).toEqual([]);
  });

  test('a locked skin cannot be worn, and its trophy unlocks it', async ({ page }) => {
    await prepare(page, { storage: { adam_os_trophies_v1: ['bench'] } });
    await page.goto('/?open=spider');
    await page.locator('[data-skin="gold"]').click();
    await expect(page.locator('[data-skin="gold"]')).toHaveAttribute('aria-pressed', 'false');
    await page.locator('[data-skin="amber"]').click();
    await expect(page.locator('[data-skin="amber"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('on phones he stands on the sound question, not behind it', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'the question fills the bottom of a phone');
    const errors = watchErrors(page);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await prepare(page);
    await page.addInitScript(() => localStorage.removeItem('adam_os_muted'));
    await page.goto('/');
    const box = page.locator('[data-sound-toast]');
    await expect(box).toBeVisible({ timeout: 15_000 });
    const height = () => page.evaluate(() => document.querySelector('[data-mascot="spider"]')!.getBoundingClientRect().top);
    const top = (await page.locator('[data-ledge]').boundingBox())!.y;
    // His head and body are above its edge.
    await expect.poll(height, { timeout: 8_000 }).toBeLessThan(top - 30);
    await box.getByRole('button').last().tap();
    await expect(box).toHaveCount(0);
    await expect.poll(height).toBeGreaterThan(top);
    expect(errors).toEqual([]);
  });

  test('the mascot is there when the screen gets its size late', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phones only: browser bars, in-app browsers, a turn while loading');
    await prepare(page);
    const real = page.viewportSize()!;
    await page.setViewportSize({ width: real.height, height: 300 });
    const spider = page.locator('[data-mascot="spider"]');
    // The scripts that come after him are slow, so the size changes before the animations are loaded.
    let started = false;
    await page.route('**/_next/static/chunks/*.js', async (route) => {
      if (started) await new Promise((r) => setTimeout(r, 1500));
      await route.continue();
    });
    page.on('request', (r) => {
      if (r.url().includes('/mascot/v3/')) started = true;
    });
    await page.goto('/', { waitUntil: 'commit' });
    await spider.waitFor({ state: 'attached' });
    await page.setViewportSize(real);
    await expect
      .poll(async () => {
        const b = await spider.boundingBox();
        return !!b && b.x >= 0 && b.y >= 0 && b.x + b.width <= real.width && b.y + b.height <= real.height;
      })
      .toBe(true);
    await page.waitForTimeout(1800);
    const b = (await spider.boundingBox())!;
    expect(b.x + b.width).toBeLessThanOrEqual(real.width);
    expect(b.y).toBeGreaterThan(real.height / 2);
  });

  test('a phone brings back a mascot that was hidden by a stray tap, once', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phones only: the menu opens under the thumb');
    await prepare(page);
    await page.goto('/?skipboot');
    await page.evaluate(() => {
      localStorage.removeItem('adam_os_mascot_back');
      localStorage.setItem('adam_os_settings', JSON.stringify({ mascot: false, liveWallpaper: false, screensaver: false, theme: 'classic' }));
    });
    await page.reload();
    const spider = page.locator('[data-mascot="spider"]');
    await expect(spider).toBeVisible();
    // The other settings are untouched.
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'classic');
    // His menu can't send him away any more.
    await spider.dispatchEvent('contextmenu', { clientX: 200, clientY: 500, bubbles: true });
    await expect(page.getByRole('menuitem', { name: 'Dance' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: /Hide/ })).toHaveCount(0);
    // Switched off in Settings, he stays away.
    await page.evaluate(() => localStorage.setItem('adam_os_settings', JSON.stringify({ ...JSON.parse(localStorage.getItem('adam_os_settings')!), mascot: false })));
    await page.reload();
    await expect(page.locator('[data-icon-id="about"]')).toBeVisible();
    await page.waitForTimeout(800);
    await expect(spider).toHaveCount(0);
  });

  test('the mascot shows a picture while his animations are still on the way', async ({ page }) => {
    await prepare(page);
    await page.route('**/mascot/v3/*.png', () => new Promise(() => undefined));
    await page.goto('/?skipboot');
    const sprite = page.locator('[data-mascot="spider"] [data-anim]');
    await expect(sprite).toBeVisible();
    expect(await sprite.evaluate((el) => getComputedStyle(el).backgroundImage)).toContain('/mascot/idle-01.png');
  });

  test('nothing repaints behind an open app on a phone', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'an app covers the whole screen only on phones');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await prepare(page);
    await page.addInitScript(() => localStorage.setItem('adam_os_settings', JSON.stringify({ screensaver: false })));
    await page.goto('/?skipboot');
    // Is anything drawn on the wallpaper's own little canvas?
    const alive = () =>
      page.locator('.os-shell canvas').first().evaluate((el: HTMLCanvasElement) => el.getContext('2d')!.getImageData(0, 0, el.width, el.height).data.some((v) => v > 0));
    await expect.poll(alive).toBe(true);
    expect(await page.locator('.bg-halftone-animate').evaluate((el) => el.getAnimations().length)).toBe(0);
    await page.locator('[data-icon-id="contact"]').click();
    await expect(page.locator('[data-window-id="contact"]')).toBeVisible();
    await expect.poll(alive).toBe(false);
    await page.waitForTimeout(400);
    expect(await alive()).toBe(false);
  });

  test('the mascot is drawn on whole pixels', async ({ page, isMobile }) => {
    await prepare(page);
    await page.goto('/?skipboot');
    const frame = page.locator('[data-mascot="spider"] [data-anim]');
    await expect(frame).toBeVisible();
    // 96 art pixels a side: exactly 2x on a desktop and 1x on a phone, with no smoothing.
    const side = isMobile ? 96 : 192;
    // Polled: he is redrawn when he changes moves, so one reading can catch an element on its way out.
    await expect
      .poll(() => frame.evaluate((el: HTMLElement) => [el.offsetWidth, el.offsetHeight, getComputedStyle(el).imageRendering]))
      .toEqual([side, side, 'pixelated']);
  });

  test('one-shot emotes always show whole frames', async ({ page, isMobile }) => {
    test.skip(isMobile, 'same sprite code');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await prepare(page);
    await page.goto('/?open=spider&item=emotes');
    await page.locator('[data-emote="cool"]').click();
    // Every stop of a strip must be a multiple of the frame width, or two half spiders show.
    const offsets = await page.evaluate(async () => {
      const seen: number[] = [];
      const end = performance.now() + 1200;
      while (performance.now() < end) {
        document.querySelectorAll<HTMLElement>('[role="dialog"] [style*="msp-"], body > * [style*="msp-"]').forEach((el) => {
          const x = Math.abs(parseFloat(getComputedStyle(el).backgroundPositionX));
          const off = x % el.offsetWidth;
          seen.push(Math.min(off, el.offsetWidth - off));
        });
        await new Promise(requestAnimationFrame);
      }
      return seen;
    });
    expect(offsets.length).toBeGreaterThan(10);
    expect(Math.max(...offsets)).toBeLessThan(0.5);
  });
});

test.describe('games', () => {
  test('LineBot finishes a lap with a PD controller', async ({ page }) => {
    const errors = watchErrors(page);
    await prepare(page);
    await page.goto('/?open=linebot');
    const win = page.getByRole('dialog', { name: 'LineBot.exe' });
    await win.getByRole('button', { name: 'PD', exact: true }).click();
    await win.getByRole('button', { name: 'Start lap' }).click();
    await expect(win.getByRole('status')).toContainText(/Lap finished/, { timeout: 20_000 });
    expect(errors).toEqual([]);
  });

  test('Router can be solved, and remembers it', async ({ page }) => {
    await prepare(page);
    await page.goto('/?open=router');
    const win = page.getByRole('dialog', { name: 'Router.exe' });
    const hint = win.getByRole('button', { name: 'Show one trace' });
    for (let i = 0; i < 8 && (await hint.isEnabled()); i++) await hint.click();
    await expect(win.getByRole('status')).toContainText('All nets routed');
    await expect(win.getByText('Next board')).toBeVisible();
    await page.goto('/?open=router');
    await expect(page.getByRole('combobox')).toContainText('Board 1 ✓');
  });

  test('Threadline starts, runs and ends', async ({ page }) => {
    const errors = watchErrors(page);
    await prepare(page);
    await page.goto('/?open=threadline');
    const stage = page.locator('[data-phase]');
    await expect(stage).toHaveAttribute('data-phase', 'ready');
    await stage.getByRole('button', { name: 'Start' }).click();
    await expect(stage).toHaveAttribute('data-phase', 'playing');
    await expect(stage).toHaveAttribute('data-hearts', '2');
    // He hangs there until the first press.
    await page.waitForTimeout(600);
    await expect(stage).toHaveAttribute('data-hearts', '2');
    await page.keyboard.press('Space');
    // Nobody holds the thread after that, so he falls: the web catches him once, then it is over.
    await expect(stage).toHaveAttribute('data-hearts', '1', { timeout: 15_000 });
    await expect(stage).toHaveAttribute('data-phase', 'over', { timeout: 15_000 });
    expect(errors).toEqual([]);
  });

  test('Threadline keeps the mode, difficulty and old record', async ({ page }) => {
    await prepare(page);
    await page.addInitScript(() => localStorage.setItem('adam_os_threadline_best', '321'));
    await page.goto('/?open=threadline');
    const win = page.getByRole('dialog', { name: 'Threadline.exe' });
    await win.getByRole('button', { name: 'Hard' }).click();
    await win.getByRole('button', { name: 'Start' }).click();
    await expect(page.locator('[data-phase]')).toHaveAttribute('data-hearts', '1');
    await page.goto('/?open=threadline');
    await expect(win.getByRole('button', { name: 'Hard' })).toHaveAttribute('aria-pressed', 'true');
    await win.getByRole('button', { name: 'Endless' }).click();
    await expect(win.getByText('321 m')).toBeVisible();
  });

  test('Threadline fills the screen and comes back without losing the run', async ({ page, isMobile }) => {
    const errors = watchErrors(page);
    await prepare(page);
    await page.goto('/?open=threadline');
    const stage = page.locator('[data-phase]');
    await stage.getByRole('button', { name: 'Start' }).click();
    const size = page.viewportSize()!;
    if (isMobile) {
      // Turning the phone is all it takes.
      await turnPhone(page, { width: size.height, height: size.width });
      await expect(stage).toHaveAttribute('data-full', 'true');
      await expect(stage).toHaveAttribute('data-phase', 'paused');
      const box = (await stage.boundingBox())!;
      expect([box.width, box.height]).toEqual([size.height, size.width]);
      await stage.getByRole('button', { name: 'Resume' }).click();
      await turnPhone(page, size);
    } else {
      await stage.getByRole('button', { name: 'Full screen' }).click();
      await expect(stage).toHaveAttribute('data-full', 'true');
      await expect(stage).toHaveAttribute('data-phase', 'playing');
      await stage.getByRole('button', { name: 'Leave full screen' }).click();
    }
    await expect(stage).toHaveAttribute('data-full', 'false');
    await expect(stage).toHaveAttribute('data-phase', isMobile ? 'paused' : 'playing');
    await noSideScroll(page);
    expect(errors).toEqual([]);
  });

  test('two thumbs: one swings, one shoots', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'touch only');
    await prepare(page);
    await page.goto('/?open=threadline');
    const win = page.getByRole('dialog', { name: 'Threadline.exe' });
    await win.getByRole('button', { name: 'Start' }).tap();
    const look = () => win.locator('canvas').evaluate((el: GameCanvas) => ({ idle: el.world!.idle, shots: el.world!.shotAt }));
    await win.getByRole('button', { name: 'Swing' }).tap();
    await expect.poll(async () => (await look()).idle).toBe(false);
    await win.getByRole('button', { name: 'Shoot' }).tap();
    await expect.poll(async () => (await look()).shots).toBeGreaterThan(0);
  });

  test('Overclock and emotes answer while the other thumb holds the thread', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'touch only');
    await prepare(page);
    await page.setViewportSize({ width: 390, height: 664 }); // an iPhone with Safari's bars
    await page.goto('/?open=threadline');
    const win = page.getByRole('dialog', { name: 'Threadline.exe' });
    await win.getByRole('button', { name: 'Start' }).tap();
    const middle = async (name: string) => {
      const box = (await win.getByRole('button', { name, exact: true }).boundingBox())!;
      // Nothing hides under the tab bar.
      expect(box.y + box.height).toBeLessThanOrEqual(664 - 56);
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    };
    const swing = { ...(await middle('Swing')), id: 1 };
    const canvas = win.locator('canvas');
    await canvas.evaluate((el: GameCanvas) => {
      el.world!.meter = 1;
      el.world!.hearts = 9;
    });
    const cdp = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchEnd', touchPoints: Array<{ x: number; y: number; id: number }>) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    await touch('touchStart', [swing]);
    for (const name of ['Emote', 'Overclock']) {
      await touch('touchStart', [swing, { ...(await middle(name)), id: name.length }]);
      await touch('touchEnd', [swing]);
    }
    await expect.poll(() => canvas.evaluate((el: GameCanvas) => [el.world!.over > 0, !!el.world!.emote])).toEqual([true, true]);
    await touch('touchEnd', []);
  });

  test('the Cable Kraken can be beaten with the keyboard', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard');
    test.setTimeout(200_000);
    const errors = watchErrors(page);
    await prepare(page, { storage: { adam_os_threadline_story: { mode: 'story', skill: 'easy', open: 0, met: true, beaten: [null] } } });
    await page.goto('/?open=threadline');
    const stage = page.locator('[data-phase]');
    await stage.getByRole('button', { name: 'Straight to the boss' }).click();
    // A player inside the page: it looks at the game and presses keys, like a person would.
    await stage.locator('canvas').evaluate((el: GameCanvas) => {
      const send = (type: string, code: string) => document.body.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true, cancelable: true }));
      let held = false;
      let shot = 0;
      const play = () => {
        const w = el.world;
        requestAnimationFrame(play);
        if (!w || w.won) return;
        if (w.dead) {
          // Lost: straight back into the fight.
          held = false;
          shot = 0;
          if (document.querySelector('[data-phase="over"]')) send('keydown', 'Space');
          return;
        }
        const b = w.boss;
        let want = w.idle || (w.rope ? !(Math.atan2(w.x - w.rope.x, w.y - w.rope.y) > 0.55 && w.vy < 0) : w.vy > 30 || w.y > 200);
        const arm = b?.jabs.find((j) => j.t > -0.7 && j.t < 0.5 && Math.abs(j.y - w.y) < 60);
        if (arm) want = arm.y < w.y ? false : !!w.rope || w.y > 110;
        if (want !== held) send(want ? 'keydown' : 'keyup', 'Space');
        held = want;
        const pull = b?.state === 'bound' && Math.abs(b.ring.t - 1.15) < 0.06;
        if (pull || (b?.state !== 'bound' && w.time > shot)) {
          send('keydown', 'KeyX');
          send('keyup', 'KeyX');
          shot = w.time + 0.28;
        }
        if (w.meter >= 1) send('keydown', 'KeyC');
      };
      play();
    });
    await expect(stage).toHaveAttribute('data-boss', 'dodge', { timeout: 20_000 });
    await expect(stage).toHaveAttribute('data-boss', 'bound', { timeout: 40_000 });
    // The story goes straight on, and the win is remembered.
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('adam_os_threadline_story')!).beaten[0]), { timeout: 150_000 }).toBe('easy');
    await expect(stage).toHaveAttribute('data-zone', '1', { timeout: 20_000 });
    await page.goto('/?open=threadline');
    await expect(page.getByText('(beaten: Easy)')).toBeVisible();
    await expect(page.getByRole('button', { name: '2. Copper forest' })).toHaveAttribute('aria-pressed', 'true');
    expect(errors).toEqual([]);
  });

  const story = (at: number) => ({ mode: 'story', skill: 'normal', at, open: 4, met: true, beaten: ['hard', 'normal', 'easy', 'easy', null] });
  const BOSS = ['kraken', 'wasp', 'turbine', 'surge', 'bug'];

  test('levels open one after the other and can be picked', async ({ page }) => {
    const errors = watchErrors(page);
    await prepare(page, { storage: { adam_os_threadline_story: { ...story(0), open: 2, beaten: ['hard', 'normal', null] } } });
    await page.goto('/?open=threadline');
    const win = page.getByRole('dialog', { name: 'Threadline.exe' });
    await expect(win.getByRole('button', { name: '4. Power supply' })).toBeDisabled();
    await win.getByRole('button', { name: '3. Cooling' }).click();
    await expect(win.locator('[data-phase]')).toHaveAttribute('data-zone', '2');
    await expect(win.getByText('beat the Turbine')).toBeVisible();
    await noSideScroll(page);
    // The choice is still there next time.
    await page.goto('/?open=threadline');
    await expect(win.getByRole('button', { name: '3. Cooling' })).toHaveAttribute('aria-pressed', 'true');
    expect(errors).toEqual([]);
  });

  BOSS.forEach((boss, level) =>
    test(`the boss of level ${level + 1} turns up, and only its pictures are fetched`, async ({ page }) => {
      const errors = watchErrors(page);
      const fetched = new Set<string>();
      page.on('response', (r) => {
        const name = /bosses\/([a-z]+)-(?!webbing)/.exec(r.url());
        if (name && r.ok()) fetched.add(name[1]);
      });
      await prepare(page, { lang: level % 2 ? 'ar' : 'en', storage: { adam_os_threadline_story: story(level) } });
      await page.goto('/?open=threadline');
      const stage = page.locator('[data-phase]');
      await stage.getByRole('button', { name: level % 2 ? 'إلى الزعيم مباشرة' : 'Straight to the boss' }).click();
      await page.keyboard.press('Space');
      const canvas = stage.locator('canvas');
      await expect.poll(() => canvas.evaluate((el: GameCanvas) => {
        el.world!.hearts = 9;
        return el.world!.boss?.kind;
      }), { timeout: 15_000 }).toBe(boss);
      await expect.poll(() => Array.from(fetched)).toEqual([boss]);
      await noSideScroll(page);
      expect(errors).toEqual([]);
    })
  );

  test('catching the Bug ends the story and unlocks a skin', async ({ page }) => {
    const errors = watchErrors(page);
    await prepare(page, { storage: { adam_os_threadline_story: story(4) } });
    await page.goto('/?open=threadline');
    const stage = page.locator('[data-phase]');
    await stage.getByRole('button', { name: 'Straight to the boss' }).click();
    await page.keyboard.press('Space');
    // The bots play the whole fight (npm run test:games); this starts where it is won.
    await expect.poll(() => stage.locator('canvas').evaluate((el: GameCanvas) => {
      const w = el.world!;
      w.hearts = 9;
      if (w.boss && w.boss.state !== 'down') Object.assign(w.boss, { state: 'down', t: 0, round: 3 });
      return w.boss?.state;
    }), { timeout: 15_000 }).toBe('down');
    await expect(stage).toHaveAttribute('data-phase', 'won', { timeout: 15_000 });
    await expect(stage.getByText('Bug caught. The computer is safe.')).toBeVisible();
    await page.goto('/?open=spider');
    await page.locator('[data-skin="overclock"]').click();
    await expect(page.locator('[data-skin="overclock"]')).toHaveAttribute('aria-pressed', 'true');
    expect(errors).toEqual([]);
  });

  test('every zone of the journey appears', async ({ page }) => {
    const errors = watchErrors(page);
    await prepare(page);
    const pictures = new Set<string>();
    const names = ['Server hall', 'Copper forest', 'Cooling', 'Power supply', 'Processor core'];
    for (let zone = 0; zone < names.length; zone++) {
      // The start screen shows the furthest zone your best run got to.
      await page.addInitScript((best) => {
        localStorage.setItem('adam_os_threadline_best', String(best));
        localStorage.setItem('adam_os_threadline_story', JSON.stringify({ mode: 'endless' }));
      }, zone * 150 + 10);
      await page.goto('/?open=threadline');
      const stage = page.locator('[data-phase]');
      await expect(stage).toHaveAttribute('data-zone', String(zone));
      await expect(page.locator('[data-reached="true"]')).toHaveCount(zone + 1);
      await expect(page.locator('dd', { hasText: names[zone] })).toBeVisible();
      // Each has its own air: the colour halfway up the picture.
      const colour = () => stage.locator('canvas').evaluate((el: HTMLCanvasElement) => {
        const d = el.getContext('2d')!.getImageData(0, 60, el.width, 20).data;
        const sum = [0, 0, 0];
        for (let i = 0; i < d.length; i += 4) for (const k of [0, 1, 2]) sum[k] += d[i + k];
        return sum.map((v) => Math.round((v * 4) / d.length / 12)).join();
      });
      await expect.poll(colour).not.toBe('0,0,0');
      pictures.add(await colour());
      await noSideScroll(page);
    }
    expect(pictures.size).toBe(5);
    expect(errors).toEqual([]);
  });

  test('draws one art pixel on a whole number of screen pixels', async ({ page }) => {
    await prepare(page);
    await page.goto('/?open=threadline');
    const canvas = page.locator('[data-phase] canvas');
    await expect(canvas).toBeVisible();
    const { across, down, height } = await canvas.evaluate((el: HTMLCanvasElement) => {
      const r = el.getBoundingClientRect();
      return { across: (r.width * devicePixelRatio) / el.width, down: (r.height * devicePixelRatio) / el.height, height: el.height };
    });
    expect(height).toBe(240);
    expect(Math.abs(across - Math.round(across))).toBeLessThan(0.03);
    expect(Math.abs(across - down)).toBeLessThan(0.03);
  });
});

test.describe('Breadboard.exe workshop', () => {
  const battery: Part = { id: 'battery', kind: 'battery', pins: ['tp1', 'tn1'], battery: '9v', on: true };

  /** Taps a hole in the top view (the camera maths mirrors CameraRig in BreadboardScene.tsx). */
  const tapHole = async (page: Page, row: RowId, col: number) => {
    const box = (await page.locator('canvas[data-engine]').boundingBox())!;
    const t = Math.tan((19 * Math.PI) / 180);
    const aspect = box.width / box.height;
    const distance = Math.max(15.5 / t, 18 / (t * aspect));
    const unit = box.height / (2 * distance * t);
    await page.mouse.click(box.x + box.width / 2 + (colX(col) + 1.2) * unit, box.y + box.height / 2 + (ROW_Z[row] + 1.4) * unit);
  };

  test('solving a challenge by hand wins a trophy', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the camera looks from another side on phones');
    const errors = watchErrors(page);
    await prepare(page);
    await page.goto('/?open=breadboard&item=challenge-light');
    await expect(page.locator('canvas[data-engine]')).toBeVisible({ timeout: 15_000 });
    await page.getByRole('button', { name: 'Top view' }).click();
    await page.waitForTimeout(1200); // the camera flies there
    await page.keyboard.press('r');
    await tapHole(page, 'tp', 3);
    await tapHole(page, 'a', 3);
    await page.keyboard.press('l');
    await tapHole(page, 'c', 3);
    await tapHole(page, 'c', 4);
    const card = page.locator('[data-challenge-card="light"]');
    await expect(card.getByRole('status')).toBeEmpty();
    await page.keyboard.press('w');
    await tapHole(page, 'a', 4);
    await tapHole(page, 'tn', 4);
    await expect(card.getByRole('status')).toContainText('Solved!');
    await expect(page.getByRole('button', { name: 'Challenges 1/12' })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('adam_os_trophies_v1'))).toContain('first-light');
    expect(errors).toEqual([]);
  });

  test('the challenge list opens from a link, in Arabic too', async ({ page }) => {
    await prepare(page, { lang: 'ar' });
    await page.goto('/?open=breadboard&item=challenges');
    const list = page.getByRole('group', { name: 'التحديات' });
    await expect(list.locator('[data-challenge]')).toHaveCount(CHALLENGES.length);
    await list.locator('[data-challenge="night"]').click();
    await expect(page.locator('[data-challenge-card="night"]')).toContainText('خائف من الظلام');
    await page.getByRole('button', { name: 'تلميح' }).click();
    await expect(page.locator('[data-challenge-card="night"]')).toContainText('1 kΩ');
    await noSideScroll(page);
  });

  test('a shared link brings the whole circuit, and undo brings your own back', async ({ page }) => {
    const errors = watchErrors(page);
    const mine: Part[] = [battery, { id: 'r', kind: 'resistor', pins: ['a1', 'a5'], ohms: 220 }];
    await prepare(page, { storage: { adam_os_breadboard_v1: { parts: mine } } });
    const code = encodeCircuit([battery, ...CHALLENGES.find((c) => c.id === 'hello')!.solution]);
    await page.goto(`/?open=breadboard#circuit=${code}`);
    await expect(page.getByText('Loaded the circuit from the link.')).toBeVisible();
    const kinds = () => page.evaluate(() => (JSON.parse(localStorage.getItem('adam_os_breadboard_v1')!).parts as { kind: string }[]).map((p) => p.kind));
    await expect.poll(kinds).toEqual(['battery', 'mcu', 'resistor', 'led', 'wire']);
    expect(new URL(page.url()).hash).toBe('');
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect.poll(kinds).toEqual(['battery', 'resistor']);
    expect(errors).toEqual([]);
  });

  test('a damaged link leaves the board alone', async ({ page }) => {
    await prepare(page);
    await page.goto('/?open=breadboard#circuit=not-a-circuit');
    await expect(page.getByText('That circuit link is damaged')).toBeVisible();
  });

  test('the ESP32 example blinks, and the scope draws it', async ({ page }) => {
    const errors = watchErrors(page);
    await prepare(page);
    await page.goto('/?open=breadboard&item=blink');
    await page.getByRole('button', { name: 'Scope' }).click();
    const scope = page.locator('[data-scope]');
    await expect(scope).toBeVisible();
    // The meter sits on the pin: it must read both levels within two seconds.
    const readings = new Set<string>();
    for (let i = 0; i < 24; i++) {
      readings.add((await scope.getAttribute('aria-label')) ?? '');
      await page.waitForTimeout(90);
    }
    const volts = Array.from(readings).map((r) => Number(/now (-?[\d.]+) V/.exec(r)?.[1]));
    expect(Math.min(...volts)).toBeLessThan(0.1);
    expect(Math.max(...volts)).toBeGreaterThan(2.5);
    expect(errors).toEqual([]);
  });
});
