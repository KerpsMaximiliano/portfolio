/**
 * Palettes (each a whole theme): the default on <html>, and the palette list in
 * the header theme control.
 */
import { showControls } from './helpers';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** The theme tokens a palette changes: accent, but also the page background, surfaces and borders. */
const tokens = (page: import('@playwright/test').Page) =>
  page.evaluate(() => {
    const cs = getComputedStyle(document.documentElement);
    return ['--accent', '--bg', '--surface', '--line', '--muted'].map((t) => cs.getPropertyValue(t).trim());
  });

test('the default palette is set on <html>', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-palette', /^(cobalto|pino|indigo|terracota)$/);
});

test('palette menu in the theme control: radio group, applies a whole theme, persists before paint, passes axe', async ({ page, isMobile }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await showControls(page);
  await expect(page.locator('html')).toHaveAttribute('data-palette', 'cobalto');
  const toggle = page.locator('#palette-toggle');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const group = page.getByRole('group', { name: 'Paleta de color' });
  await expect(group.getByRole('radio')).toHaveCount(4);
  await expect(group.getByRole('radio', { name: 'Cobalto' })).toBeChecked();
  // Focus moves into the list, on the checked option.
  await expect(group.getByRole('radio', { name: 'Cobalto' })).toBeFocused();
  const cobalto = await tokens(page);

  // Arrow keys move within the group (native radios) and apply as they go.
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('html')).toHaveAttribute('data-palette', 'pino');
  const pino = await tokens(page);
  pino.forEach((v, i) => expect(v).not.toBe(cobalto[i]));

  const results = await new AxeBuilder({ page }).include('.theme-ctl').withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);

  // Esc closes and returns focus to the button.
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();

  // Restored by the head script on the next page, before any module runs.
  await page.goto('/proyectos/');
  expect(await page.evaluate(() => document.documentElement.dataset.palette)).toBe('pino');
  await showControls(page);
  await page.locator('#palette-toggle').click();
  await expect(page.getByRole('radio', { name: 'Pino' })).toBeChecked();
  // A click outside closes it.
  await page.locator(isMobile ? '#site-menu .pref-label' : 'main h1').first().click();
  await expect(page.locator('#palette-toggle')).toHaveAttribute('aria-expanded', 'false');
});
