import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('the palette code and index are not loaded on page view', async ({ page }) => {
  const urls: string[] = [];
  page.on('request', (r) => urls.push(r.url()));
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(urls.filter((u) => /palette|search-index/.test(u))).toEqual([]);
});

test('search button shows its label and shortcut (wide) or a tooltip (narrow)', async ({ page, isMobile }) => {
  await page.goto('/');
  const btn = page.getByRole('button', { name: 'Buscar en el sitio' });
  await expect(btn).toHaveAttribute('aria-keyshortcuts', /Control\+K/);
  if (isMobile) {
    await btn.focus();
    await expect(btn.locator('.tip')).toBeVisible();
    await expect(btn.locator('.tip')).toHaveText('Buscar en el sitio');
  } else {
    await expect(btn.locator('.search-label')).toHaveText('Buscar');
    await expect(btn.locator('kbd')).toHaveAttribute('data-shortcut', 'Ctrl K');
  }
});

test('on macOS the shortcut reads ⌘ K', async ({ browser }) => {
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  });
  const page = await context.newPage();
  await page.addInitScript(() => Object.defineProperty(navigator, 'platform', { get: () => 'MacIntel' }));
  await page.goto('/en/');
  await expect(page.locator('[data-shortcut]')).toHaveAttribute('data-shortcut', '⌘ K');
  await context.close();
});

test('the current page is not offered; pages have no subtitle', async ({ page }) => {
  await page.goto('/proyectos/');
  await page.keyboard.press('Control+k');
  const pages = page.getByRole('dialog').getByRole('group', { name: 'Páginas' });
  await expect(pages.getByRole('option')).toHaveText(['Inicio', 'Experiencia', 'Tecnologías', 'IA', 'Formación', 'Contacto']);
  await expect(pages.locator('.pal-sub')).toHaveCount(0);
});

test('a failed index load shows the error, and the next open retries', async ({ page }) => {
  let fail = true;
  await page.route('**/search-index.es.json', (route) => (fail ? route.fulfill({ status: 500, body: '' }) : route.continue()));
  await page.goto('/');
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('.pal-empty')).toHaveText('No se pudo cargar el índice de búsqueda');
  await page.keyboard.press('Escape');
  fail = false;
  await page.keyboard.press('Control+k');
  await expect(dialog.getByRole('group', { name: 'Páginas' })).toBeVisible();
  await expect(dialog.locator('.pal-empty')).toBeHidden();
});

test('Ctrl+Enter opens the active result in a new tab', async ({ page, context }) => {
  await page.goto('/');
  await page.keyboard.press('Control+k');
  await page.getByRole('dialog').getByRole('combobox').fill('angular');
  await expect(page.getByRole('dialog').getByRole('option').first()).toHaveAttribute('aria-selected', 'true');
  const popup = context.waitForEvent('page');
  await page.keyboard.press('Control+Enter');
  const tab = await popup;
  await tab.waitForLoadState();
  expect(new URL(tab.url()).pathname).toMatch(/angular/);
  await expect(page).toHaveURL(/\/$/);
});

test('Ctrl+K opens the palette; arrows, Enter navigate to the result', async ({ page }) => {
  await page.goto('/proyectos/');
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: 'Buscar en el sitio' });
  await expect(dialog).toBeVisible();
  const input = dialog.getByRole('combobox', { name: 'Buscar en el sitio' });
  await expect(input).toBeFocused();

  // Empty query: pages and projects.
  await expect(dialog.getByRole('group', { name: 'Páginas' })).toBeVisible();

  await input.fill('nestjs');
  const status = dialog.getByRole('status');
  await expect(status).toHaveText(/\d+ resultados?/);
  const first = dialog.getByRole('option').first();
  await expect(first).toContainText('NestJS');
  await expect(first).toHaveAttribute('aria-selected', 'true');
  await expect(input).toHaveAttribute('aria-activedescendant', (await first.getAttribute('id'))!);

  // ↓ moves the active option, ↑ comes back.
  await page.keyboard.press('ArrowDown');
  await expect(first).toHaveAttribute('aria-selected', 'false');
  await page.keyboard.press('ArrowUp');
  await expect(first).toHaveAttribute('aria-selected', 'true');

  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/tecnologias\/frameworks\/nestjs\/$/);
});

test('Esc closes the palette and focus returns to the search button; page scroll is locked while open', async ({ page }) => {
  await page.goto('/');
  const btn = page.getByRole('button', { name: 'Buscar en el sitio' });
  await btn.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(btn).toBeFocused();
});

test('no results message and accessible palette (axe)', async ({ page }) => {
  await page.goto('/en/');
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: 'Search the site' });
  await dialog.getByRole('combobox').fill('angular');
  await expect(dialog.getByRole('group', { name: 'Technologies' })).toBeVisible();
  const results = await new AxeBuilder({ page }).include('dialog').withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  await dialog.getByRole('combobox').fill('qqqqzz');
  await expect(dialog.getByText('No results for this search')).toBeVisible();
});
