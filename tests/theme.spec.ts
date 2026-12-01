/**
 * Two-state theme toggle: follows the OS until the visitor chooses, then the
 * explicit choice persists across navigation and reloads.
 */
import { test, expect } from './fixtures';
import type { Page } from '@playwright/test';
import { showControls } from './helpers';

const PAGES = ['/experiencia/', '/proyectos/muvin/', '/tecnologias/', '/tecnologias/frameworks/angular/', '/ia/', '/formacion/', '/en/', '/contacto/'];

/** The theme on screen, read from the computed page background (not from attributes). */
const shown = (page: Page) =>
  page.evaluate(() => {
    const [r, g, b] = getComputedStyle(document.body).backgroundColor.match(/\d+/g)!.map(Number);
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! < 128 ? 'dark' : 'light';
  });

const stored = (page: Page) => page.evaluate(() => localStorage.getItem('theme'));

test.describe('OS in dark mode', () => {
  test.use({ colorScheme: 'dark' });

  test('first visit follows the OS; a click switches to light and it persists everywhere', async ({ page }) => {
    await page.goto('/');
    await showControls(page);
    const btn = page.locator('#theme-toggle');
    expect(await shown(page)).toBe('dark');
    expect(await stored(page)).toBeNull();
    await expect(btn).toHaveAccessibleName('Cambiar a tema claro');
    await expect(btn.locator('.i-light')).toBeVisible();
    await expect(btn.locator('.i-dark')).toBeHidden();

    await btn.click();
    await expect.poll(() => shown(page)).toBe('light');
    expect(await stored(page)).toBe('light');
    await expect(btn).toHaveAccessibleName('Cambiar a tema oscuro');
    await expect(btn.locator('[data-tip]')).toHaveText('Cambiar a tema oscuro');
    await expect(btn.locator('.i-dark')).toBeVisible();

    for (const path of PAGES) {
      await page.goto(path);
      expect(await shown(page), path).toBe('light');
      await expect(page.locator('#theme-toggle')).toHaveAttribute('aria-label', /dark|oscuro/);
    }
    await page.reload();
    expect(await shown(page)).toBe('light');

    // Back to dark: also explicit and persisted.
    await showControls(page);
    await page.locator('#theme-toggle').click();
    await expect.poll(() => shown(page)).toBe('dark');
    expect(await stored(page)).toBe('dark');
    for (const path of PAGES.slice(0, 4)) {
      await page.goto(path);
      expect(await shown(page), path).toBe('dark');
    }
    await page.reload();
    expect(await shown(page)).toBe('dark');
  });

  test('a double click during the transition does not leave the theme half switched', async ({ page }) => {
    await page.goto('/');
    await showControls(page);
    await page.locator('#theme-toggle').dblclick();
    // The transition ends by removing theme-vt; only then is the state final.
    await expect.poll(() => page.evaluate(() => document.documentElement.classList.contains('theme-vt'))).toBe(false);
    await expect.poll(() => stored(page)).not.toBeNull();
    expect(await stored(page)).toBe(await shown(page));
  });
});

test.describe('OS in light mode', () => {
  test.use({ colorScheme: 'light' });

  test('first visit is light; a click switches to dark and it persists', async ({ page }) => {
    await page.goto('/proyectos/');
    await showControls(page);
    const btn = page.locator('#theme-toggle');
    expect(await shown(page)).toBe('light');
    await expect(btn).toHaveAccessibleName('Cambiar a tema oscuro');
    await btn.click();
    await expect.poll(() => shown(page)).toBe('dark');
    for (const path of PAGES) {
      await page.goto(path);
      expect(await shown(page), path).toBe('dark');
    }
    await showControls(page);
    await page.locator('#theme-toggle').click();
    await expect.poll(() => shown(page)).toBe('light');
    await page.goto('/');
    expect(await shown(page)).toBe('light');
  });

  test('without a stored choice the page follows a live OS change', async ({ page }) => {
    await page.goto('/en/');
    await showControls(page);
    const btn = page.locator('#theme-toggle');
    await expect(btn).toHaveAccessibleName('Switch to dark theme');
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect.poll(() => shown(page)).toBe('dark');
    await expect(btn).toHaveAccessibleName('Switch to light theme');
  });

  test('a stored choice wins over a live OS change', async ({ page }) => {
    await page.goto('/');
    await showControls(page);
    await page.locator('#theme-toggle').click();
    await expect.poll(() => shown(page)).toBe('dark');
    await page.emulateMedia({ colorScheme: 'light' });
    // The OS change has reached the page (and its change listeners) before asserting.
    await expect.poll(() => page.evaluate(() => matchMedia('(prefers-color-scheme: light)').matches)).toBe(true);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    expect(await shown(page)).toBe('dark');
    await page.goto('/ia/');
    expect(await shown(page)).toBe('dark');
  });
});
