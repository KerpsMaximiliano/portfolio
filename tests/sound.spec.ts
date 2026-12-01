import { showControls } from './helpers';
import { test, expect } from './fixtures';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Counts AudioContexts and started oscillators, so tests can prove nothing plays while off. */
const instrument = (page: Page) =>
  page.addInitScript(() => {
    const w = window as unknown as { __audio: { contexts: number; notes: number } };
    w.__audio = { contexts: 0, notes: 0 };
    const Native = window.AudioContext;
    window.AudioContext = class extends Native {
      constructor(...args: ConstructorParameters<typeof AudioContext>) {
        super(...args);
        w.__audio.contexts++;
      }
      override createOscillator() {
        const osc = super.createOscillator();
        const start = osc.start.bind(osc);
        osc.start = (when?: number) => {
          w.__audio.notes++;
          start(when);
        };
        return osc;
      }
    };
  });

const audio = (page: Page) => page.evaluate(() => (window as unknown as { __audio: { contexts: number; notes: number } }).__audio);

test('sound toggle is off by default, toggles, persists and renames itself', async ({ page }) => {
  await instrument(page);
  await page.goto('/');
  await showControls(page);
  const btn = page.locator('#sound-toggle');
  await expect(btn).toHaveAttribute('aria-pressed', 'false');
  await expect(btn).toHaveAccessibleName('Activar sonidos');

  // Off: interactions never create an AudioContext.
  // The click requests its sound before switching the theme, so once the theme
  // has switched, a sound (if any) would already have been requested.
  await page.locator('#theme-toggle').click();
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme ?? '')).not.toBe('');
  await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('theme-vt'))).toBe(false);
  expect(await audio(page)).toEqual({ contexts: 0, notes: 0 });

  await btn.click();
  await expect(btn).toHaveAttribute('aria-pressed', 'true');
  await expect(btn).toHaveAccessibleName('Desactivar sonidos');
  await expect(btn.locator('[data-tip]')).toHaveText('Desactivar sonidos');
  await expect.poll(() => audio(page)).toEqual({ contexts: 1, notes: 2 });

  // On: a theme change plays one more note.
  await page.locator('#theme-toggle').click();
  await expect.poll(async () => (await audio(page)).notes).toBe(3);

  await page.reload();
  await expect(btn).toHaveAttribute('aria-pressed', 'true');
  // Never autoplays: no AudioContext after a reload until something is clicked.
  expect((await audio(page)).contexts).toBe(0);
  await showControls(page);
  await expect(btn).toHaveAccessibleName('Desactivar sonidos');

  await btn.click();
  await expect(btn).toHaveAttribute('aria-pressed', 'false');
  await page.reload();
  await expect(btn).toHaveAttribute('aria-pressed', 'false');
  expect(await audio(page)).toEqual({ contexts: 0, notes: 0 });
});

test('sound toggle is translated and works without storage', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked');
      },
    });
  });
  await page.goto('/en/');
  await showControls(page);
  const btn = page.locator('#sound-toggle');
  await expect(btn).toHaveAccessibleName('Turn sounds on');
  await btn.click();
  await expect(btn).toHaveAttribute('aria-pressed', 'true');
  await expect(btn).toHaveAccessibleName('Turn sounds off');
});

test('header passes axe with sounds off and on', async ({ page }) => {
  await page.goto('/');
  const axe = () =>
    new AxeBuilder({ page }).include('.site-header').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  expect((await axe()).violations.map((v) => v.id)).toEqual([]);
  // Narrow screens: the controls (and the open sheet) are checked too.
  await showControls(page);
  await page.locator('#sound-toggle').click();
  expect((await axe()).violations.map((v) => v.id)).toEqual([]);
});

test('with sounds on, a filter list and the command palette play their own sounds', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop header');
  await instrument(page);
  await page.goto('/proyectos/');
  await page.locator('#sound-toggle').click();
  await expect.poll(async () => (await audio(page)).notes).toBe(2);
  // Opening a filter list: one short note.
  await page.locator('[data-filters] [role="combobox"]').first().click();
  await expect.poll(async () => (await audio(page)).notes).toBe(3);
  await page.keyboard.press('Escape');
  // Command palette: a two-note chime.
  await page.keyboard.press('Control+k');
  await expect.poll(async () => (await audio(page)).notes).toBe(5);
});

test('sound is a plain on/off toggle: no volume control, nothing in the header moves', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop header');
  await page.goto('/');
  await expect(page.getByRole('slider')).toHaveCount(0);
  await showControls(page);
  const before = await page.locator('.site-header .actions > *').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().x));
  await page.locator('#sound-toggle').click();
  await page.locator('#sound-toggle').hover();
  const after = await page.locator('.site-header .actions > *').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().x));
  expect(after).toEqual(before);
});

test('without Web Audio the toggle is disabled and explains why', async ({ page }) => {
  await page.addInitScript(() => {
    // @ts-expect-error: simulate a browser without Web Audio
    delete window.AudioContext;
    // @ts-expect-error: and without the prefixed one
    delete window.webkitAudioContext;
  });
  await page.goto('/');
  await showControls(page);
  const btn = page.locator('#sound-toggle');
  await expect(btn).toHaveAttribute('aria-disabled', 'true');
  await expect(btn).toHaveAccessibleName('Este navegador no puede reproducir los sonidos');
  await btn.dispatchEvent('click');
  await expect(btn).toHaveAttribute('aria-pressed', 'false');
});
