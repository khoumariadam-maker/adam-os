import { test, expect, Page } from '@playwright/test';

// Behaviour tests for the Step 3 features: each one opens, works at phone size, works in Arabic,
// and doesn't scroll sideways. No screenshots here (screens.spec.ts owns the baselines).

const prepare = async (page: Page, opts: { lang?: 'en' | 'ar'; booted?: boolean; tour?: boolean } = {}) => {
  const { lang = 'en', booted = true, tour = false } = opts;
  await page.addInitScript(
    ([l, b, t]) => {
      if (b) localStorage.setItem('adam_os_booted', '1');
      // The first-visit tour stays out of the way unless a test is about it.
      if (!t) localStorage.setItem('adam_os_tour_v1', 'done');
      localStorage.setItem('adam_os_muted', 'true');
      localStorage.setItem('adam_os_lang', l as string);
      localStorage.setItem('adam_os_settings', JSON.stringify({ liveWallpaper: false, screensaver: false, customCursor: false }));
    },
    [lang, booted, tour] as const
  );
  await page.route('https://api.github.com/**', (route) => route.abort());
};

/** Console errors and uncaught exceptions, minus the GitHub requests the tests block on purpose. */
const watchErrors = (page: Page) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED/.test(m.text())) errors.push(m.text());
  });
  return errors;
};

const noSideScroll = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

test.describe('deep links', () => {
  test('open a case study from a shared link, skipping the boot', async ({ page }) => {
    const errors = watchErrors(page);
    await prepare(page, { booted: false }); // a first-time visitor still lands straight on the project
    await page.goto('/?open=projects&item=race-challenge');
    const win = page.getByRole('dialog', { name: 'Projects.exe' });
    await expect(win).toBeVisible();
    await expect(win.getByRole('heading', { name: /Race Challenge/ })).toBeVisible();
    await expect(page.locator('[data-project-id="race-challenge"]')).toHaveAttribute('aria-current', 'true');
    // The link is cleaned out of the address bar once used.
    await expect.poll(() => new URL(page.url()).search).toBe('');
    await noSideScroll(page);
    expect(errors).toEqual([]);
  });

  test('aliases and unknown values', async ({ page }) => {
    await prepare(page);
    await page.goto('/?open=cv');
    await expect(page.getByRole('dialog', { name: 'Resume.exe' })).toBeVisible();
    await page.goto('/?open=nope&item=../../etc');
    await expect(page.locator('[data-icon-id="projects"]')).toBeVisible();
    await expect(page.getByRole('dialog', { name: 'Projects.exe' })).toHaveCount(0);
  });

  test('works in Arabic', async ({ page }) => {
    const errors = watchErrors(page);
    await prepare(page, { lang: 'ar' });
    await page.goto('/?open=projects&item=smart-irrigation');
    const win = page.getByRole('dialog', { name: 'المشاريع.exe' });
    await expect(win).toBeVisible();
    await expect(win.getByRole('heading', { name: 'نظام الري الذكي' })).toBeVisible();
    await expect(win.getByRole('button', { name: /نسخ الرابط/ })).toBeVisible();
    await noSideScroll(page);
    expect(errors).toEqual([]);
  });

  test('copy link gives back a link to the same case study', async ({ page, context, isMobile }) => {
    test.skip(isMobile, 'clipboard permissions are a desktop-browser concern');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await prepare(page);
    await page.goto('/?open=projects&item=rpi-selfhost');
    await page.getByRole('button', { name: 'Copy link' }).click();
    await expect(page.getByRole('button', { name: 'Link copied' })).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(new URL(copied).search).toBe('?open=projects&item=rpi-selfhost');
  });

  test('Ctrl+K jumps to a project by name', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the palette is a keyboard feature');
    await prepare(page);
    await page.goto('/');
    await expect(page.locator('[data-icon-id="projects"]')).toBeVisible();
    await page.keyboard.press('Control+k');
    await expect(page.getByRole('dialog', { name: 'Search apps and actions' })).toBeVisible();
    await page.keyboard.type('race');
    await expect(page.getByRole('option', { name: /Project: Race Challenge/ })).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-project-id="race-challenge"]')).toHaveAttribute('aria-current', 'true');
  });
});

test.describe('Car.exe', () => {
  test('connects, decodes live PIDs and raises a harsh-braking alert', async ({ page }) => {
    const errors = watchErrors(page);
    await prepare(page);
    await page.goto('/?open=car');
    const win = page.getByRole('dialog', { name: 'Car.exe' });
    await expect(win).toBeVisible();
    await expect(win.getByText('SIMULATION', { exact: false })).toBeVisible();
    await expect(win.getByRole('status').filter({ hasText: 'connected' })).toHaveText('connected');
    // Each tile shows the value decoded from the raw reply next to it.
    const rpm = win.getByRole('region', { name: /^RPM:/ });
    await expect(rpm.getByText(/< 41 0C [0-9A-F]{2} [0-9A-F]{2}$/)).toBeVisible();
    // Pause first so the reply and the shown value come from the same moment.
    await win.getByRole('button', { name: 'Pause' }).click();
    const reply = (await rpm.getByText(/< 41 0C/).textContent())!.split('<')[1].trim().split(' ');
    const decoded = (256 * parseInt(reply[2], 16) + parseInt(reply[3], 16)) / 4;
    await expect(rpm).toHaveAccessibleName(`RPM: ${decoded.toFixed(0)} rpm`);
    await win.getByRole('button', { name: 'Resume' }).click();

    await win.getByRole('button', { name: 'Brake hard' }).click();
    await expect(win.getByRole('list').filter({ hasText: 'Harsh braking' })).toBeVisible({ timeout: 20_000 });
    await noSideScroll(page);
    expect(errors).toEqual([]);
  });

  test('reads and clears fault codes, and survives a lost link', async ({ page }) => {
    await prepare(page);
    await page.goto('/?open=obd&item=codes');
    const win = page.getByRole('dialog', { name: 'Car.exe' });
    await win.getByRole('button', { name: /Read codes/ }).click();
    await expect(win.getByText('43 01 33 01 71 03 00')).toBeVisible();
    await expect(win.getByRole('cell', { name: 'P0420' })).toBeVisible();
    await expect(win.getByRole('cell', { name: 'U0100' })).toBeVisible();
    await win.getByRole('button', { name: /Clear codes/ }).click();
    await expect(win.getByText(/Codes cleared/)).toBeVisible();

    // Error state: drop the BLE link, then reconnect.
    await win.getByRole('button', { name: 'Dashboard' }).click();
    await win.getByRole('button', { name: 'Disconnect' }).click();
    await expect(win.getByRole('alert')).toContainText('not connected');
    await win.getByRole('button', { name: 'Reconnect' }).first().click();
    await expect(win.getByRole('status').filter({ hasText: 'connected' })).toHaveText('connected');
  });

  test('works in Arabic at phone size without sideways scroll', async ({ page }) => {
    const errors = watchErrors(page);
    await prepare(page, { lang: 'ar' });
    await page.goto('/?open=car&item=how');
    const win = page.getByRole('dialog', { name: 'السيارة.exe' });
    await expect(win).toBeVisible();
    await expect(win.getByRole('img', { name: /مخطط كتلي/ })).toBeVisible();
    await win.getByRole('button', { name: 'لوحة القيادة' }).click();
    await expect(win.getByRole('region', { name: /^دورات المحرك:/ })).toBeVisible();
    await noSideScroll(page);
    expect(errors).toEqual([]);
  });
});

test.describe('first-visit tour', () => {
  test('offered once, five steps, then never again', async ({ page }) => {
    const errors = watchErrors(page);
    await prepare(page, { tour: true });
    await page.goto('/');
    const offer = page.getByRole('dialog', { name: 'New here?' });
    await expect(offer).toBeVisible({ timeout: 8_000 });
    await offer.getByRole('button', { name: 'Show me' }).click();
    const card = page.getByRole('dialog').filter({ hasText: /Step \d of 5/ });
    const titles = ['About.exe', 'Projects.exe', 'Car.exe', 'Lab.exe + Breadboard.exe', 'Hiring?'];
    for (let i = 0; i < titles.length; i++) {
      const title = titles[i];
      await expect(card).toContainText(`Step ${i + 1} of 5`);
      await expect(card.getByRole('heading', { name: title })).toBeVisible();
      await noSideScroll(page);
      await card.getByRole('button', { name: i === 4 ? 'Done' : 'Next' }).click();
    }
    await expect(card).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('adam_os_tour_v1'))).toBe('done');
    await page.reload();
    await expect(page.locator('[data-icon-id="about"]')).toBeVisible();
    await page.waitForTimeout(3_500);
    await expect(page.getByRole('dialog', { name: 'New here?' })).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('Esc skips it, and a shared link never shows it', async ({ page }) => {
    await prepare(page, { tour: true });
    await page.goto('/?open=car');
    await expect(page.getByRole('dialog', { name: 'Car.exe' })).toBeVisible();
    await page.waitForTimeout(3_500);
    await expect(page.getByRole('dialog', { name: 'New here?' })).toHaveCount(0);

    await page.goto('/');
    const offer = page.getByRole('dialog', { name: 'New here?' });
    await offer.getByRole('button', { name: 'Show me' }).click({ timeout: 8_000 });
    await expect(page.getByText('Step 1 of 5')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByText('Step 1 of 5')).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('adam_os_tour_v1'))).toBe('done');
  });

  test('in Arabic', async ({ page }) => {
    const errors = watchErrors(page);
    await prepare(page, { lang: 'ar', tour: true });
    await page.goto('/');
    const offer = page.getByRole('dialog', { name: 'جديد هنا؟' });
    await offer.getByRole('button', { name: 'أرني' }).click({ timeout: 8_000 });
    await expect(page.getByText('الخطوة 1 من 5')).toBeVisible();
    await page.getByRole('button', { name: 'التالي' }).click();
    await expect(page.getByRole('heading', { name: 'المشاريع.exe' })).toBeVisible();
    await noSideScroll(page);
    expect(errors).toEqual([]);
  });

  test('restart from Ctrl+K', async ({ page, isMobile }) => {
    test.skip(isMobile, 'keyboard shortcut');
    await prepare(page);
    await page.goto('/');
    await expect(page.locator('[data-icon-id="about"]')).toBeVisible();
    await page.keyboard.press('Control+k');
    const palette = page.getByRole('dialog', { name: 'Search apps and actions' });
    await expect(palette).toBeVisible();
    await page.keyboard.type('tour');
    await palette.getByRole('option', { name: /Take the tour/ }).click();
    await expect(page.getByText('Step 1 of 5')).toBeVisible();
  });
});

test.describe('last-updated stamp', () => {
  test('Start menu and résumé show the date of the last update', async ({ page, isMobile }) => {
    await prepare(page);
    await page.goto('/resume/');
    const stamp = page.locator('footer time');
    await expect(stamp).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/);
    await expect(stamp).toHaveText(/^\d{1,2} [A-Z][a-z]+ \d{4}$/);
    if (isMobile) return; // the Start menu is a desktop thing; phones use the tab bar
    await page.goto('/');
    await page.getByRole('button', { name: /Start/ }).first().click();
    await expect(page.getByRole('menu').getByText(/^Last updated:/)).toBeVisible();
  });
});
