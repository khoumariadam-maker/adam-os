import { expect, Page } from '@playwright/test';

// Shared by the behaviour tests.

export const prepare = async (page: Page, opts: { lang?: 'en' | 'ar'; booted?: boolean; tour?: boolean; storage?: Record<string, unknown> } = {}) => {
  const { lang = 'en', booted = true, tour = false, storage = {} } = opts;
  await page.addInitScript(
    ([l, b, t, extra]) => {
      if (b) localStorage.setItem('adam_os_booted', '1');
      // The first-visit tour stays out of the way unless a test is about it.
      if (!t) localStorage.setItem('adam_os_tour_v1', 'done');
      localStorage.setItem('adam_os_muted', 'true');
      localStorage.setItem('adam_os_lang', l as string);
      if (localStorage.getItem('adam_os_settings') === null)
        localStorage.setItem('adam_os_settings', JSON.stringify({ liveWallpaper: false, screensaver: false, customCursor: false }));
      for (const [key, value] of Object.entries(extra)) if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(value));
    },
    [lang, booted, tour, storage] as const
  );
  await page.route('https://api.github.com/**', (route) => route.abort());
};

/** Console errors and uncaught exceptions, minus the GitHub requests the tests block on purpose. */
export const watchErrors = (page: Page) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED/.test(m.text())) errors.push(m.text());
  });
  return errors;
};

export const noSideScroll = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

/**
 * Turns the phone. Goes through the emulator, like the browser's own device toolbar: `setViewportSize` also
 * resizes the browser's window, which newer Chromium versions refuse while a game is in real full screen.
 */
export const turnPhone = async (page: Page, to: { width: number; height: number }) => {
  const cdp = await page.context().newCDPSession(page);
  const wide = to.width > to.height;
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    ...to,
    screenWidth: to.width,
    screenHeight: to.height,
    deviceScaleFactor: await page.evaluate(() => window.devicePixelRatio),
    mobile: true,
    screenOrientation: { type: wide ? 'landscapePrimary' : 'portraitPrimary', angle: wide ? 90 : 0 },
  });
};
