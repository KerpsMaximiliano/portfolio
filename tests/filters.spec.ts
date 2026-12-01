import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('clear filters is disabled until a filter is active, and again after clearing', async ({ page }) => {
  await page.goto('/proyectos/');
  const reset = page.getByRole('button', { name: 'Limpiar filtros' });
  await expect(reset).toBeDisabled();
  await page.goto('/proyectos/?industry=fashion');
  await expect(reset).toBeEnabled();
  await reset.click();
  await expect(reset).toBeDisabled();
  await expect(page.getByRole('combobox', { name: /Tecnología/ })).toBeFocused();
  await expect(page.getByRole('combobox', { name: /Rubro/ })).toHaveAccessibleName('Rubro Todos');
});

test('combobox: keyboard open, arrows, Home/End, Enter, Esc and type-ahead', async ({ page }) => {
  await page.goto('/proyectos/');
  const company = page.getByRole('combobox', { name: /Empresa/ });
  await expect(company).toHaveAttribute('aria-expanded', 'false');
  await company.focus();

  // ↓ opens on the selected option ("Todas").
  await page.keyboard.press('ArrowDown');
  await expect(company).toHaveAttribute('aria-expanded', 'true');
  const listbox = page.getByRole('listbox', { name: 'Empresa' });
  await expect(listbox).toBeVisible();
  const active = () => company.getAttribute('aria-activedescendant');
  const activeText = async () => page.locator(`#${await active()}`).innerText();
  expect(await activeText()).toMatch(/^Todas/);

  await page.keyboard.press('End');
  const last = await activeText();
  await page.keyboard.press('Home');
  expect(await activeText()).toMatch(/^Todas/);
  await page.keyboard.press('ArrowDown');
  expect(await activeText()).not.toMatch(/^Todas/);

  // Esc closes without changing the value.
  await page.keyboard.press('Escape');
  await expect(company).toHaveAttribute('aria-expanded', 'false');
  await expect(company).toHaveAccessibleName('Empresa Todas');
  await expect(company).toBeFocused();

  // Type-ahead: "k" jumps to Kanddys; Enter chooses it and filters the list.
  await page.keyboard.press('k');
  await expect(company).toHaveAttribute('aria-expanded', 'true');
  expect(await activeText()).toMatch(/^Kanddys/);
  await page.keyboard.press('Enter');
  await expect(company).toHaveAttribute('aria-expanded', 'false');
  await expect(company).toHaveAccessibleName('Empresa Kanddys');
  await expect(page).toHaveURL(/company=kanddys/);
  await expect(page.locator('[data-count]')).toHaveText('1 proyecto');
  await expect(page.getByRole('button', { name: 'Limpiar filtros' })).toBeEnabled();

  // The chosen option is marked as selected.
  await page.keyboard.press('ArrowDown');
  await expect(listbox.getByRole('option', { selected: true })).toContainText('Kanddys');
  await page.keyboard.press('Escape');
  expect(last).not.toBe('');
});

test('combobox with more than 10 options has a search field that filters options', async ({ page }) => {
  await page.goto('/proyectos/');
  const tech = page.getByRole('combobox', { name: /Tecnología/ });
  await tech.click();
  const search = page.getByRole('searchbox', { name: 'Buscar tecnología' });
  await expect(search).toBeFocused();
  const listbox = page.getByRole('listbox', { name: 'Tecnología' });
  const all = await listbox.getByRole('option').count();
  expect(all).toBeGreaterThan(10);

  await search.fill('nest');
  await expect(listbox.getByRole('option')).toHaveCount(1);
  await expect(page.locator('#f-tech-lb ~ [role="status"]')).toHaveText('1 opción');
  await expect(search).toHaveAttribute('aria-activedescendant', /f-tech-opt-/);
  await page.keyboard.press('Enter');
  await expect(tech).toBeFocused();
  await expect(page).toHaveURL(/tech=nestjs/);
  await expect(page.locator('[data-count]')).toHaveText('2 proyectos');

  // No match: a message, and Esc closes back on the combobox.
  await tech.press('Enter');
  await search.fill('zzzz');
  await expect(page.locator('#f-tech-lb ~ .cb-empty')).toHaveText('Sin coincidencias');
  await expect(page.locator('#f-tech-lb ~ .cb-empty')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(tech).toHaveAttribute('aria-expanded', 'false');
  await expect(tech).toBeFocused();
});

test('filters page with an open combobox has no axe violations', async ({ page }) => {
  await page.goto('/proyectos/');
  await page.getByRole('combobox', { name: /Tecnología/ }).click();
  const results = await new AxeBuilder({ page }).include('[data-filters]').withTags(['wcag2a', 'wcag2aa', 'wcag22aa']).analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
});

test('without JavaScript every project is listed and the native filters stay hidden', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/proyectos/');
  await expect(page.locator('[data-filters]')).toBeHidden();
  expect(await page.locator('[data-item]').count()).toBeGreaterThan(10);
  await ctx.close();
});

test('Tab in the combobox search chooses the active option and moves focus on', async ({ page }) => {
  await page.goto('/proyectos/');
  const tech = page.getByRole('combobox', { name: /Tecnología/ });
  await tech.click();
  const search = page.getByRole('searchbox', { name: 'Buscar tecnología' });
  await search.fill('nest');
  await page.keyboard.press('Tab');
  await expect(page).toHaveURL(/tech=nestjs/);
  await expect(tech).toHaveAttribute('aria-expanded', 'false');
  await expect(tech).not.toBeFocused();
  // Focus moved forward to the next control: the company combobox.
  await expect(page.getByRole('combobox', { name: /Empresa/ })).toBeFocused();
});

test('faceted filters: options without results are disabled with a count of 0, in any order', async ({ page }) => {
  await page.goto('/proyectos/?company=travelier');
  await expect(page.locator('[data-count]')).toHaveText('1 proyecto');
  const industry = page.getByRole('combobox', { name: /Rubro/ });
  await industry.click();
  const list = page.getByRole('listbox', { name: 'Rubro' });
  await expect(list.getByRole('option', { name: /Transporte de pasajeros/ })).not.toHaveAttribute('aria-disabled', 'true');
  const disabled = list.locator('[aria-disabled="true"]');
  expect(await disabled.count()).toBeGreaterThan(0);
  await expect(disabled.first().locator('.cb-count')).toHaveText('0');
  // A disabled option cannot be chosen, by click or keyboard: the value stays.
  await disabled.first().click({ force: true });
  await expect(industry).toHaveAccessibleName('Rubro Todos');
  // Every enabled option, in every filter, leaves at least one project.
  await page.keyboard.press('Escape');
  for (const key of ['tech', 'industry']) {
    const zero = await page.locator(`#f-${key} option:not([disabled])`).evaluateAll((os) =>
      os.filter((o) => (o as HTMLOptionElement).value && / \(0\)$/.test(o.textContent ?? '')).length,
    );
    expect(zero, key).toBe(0);
  }
});

test('filter options are single-line and the open list is opaque', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/proyectos/');
  await page.getByRole('combobox', { name: /Tecnología/ }).click();
  const heights = await page.locator('#f-tech-lb [role="option"]').evaluateAll((os) => os.map((o) => (o as HTMLElement).offsetHeight));
  expect(Math.max(...heights)).toBeLessThanOrEqual(Math.min(...heights));
  const bg = await page.locator('#f-tech-lb').evaluate((l) => getComputedStyle(l.parentElement!).backgroundColor);
  expect(bg).not.toMatch(/rgba\(.*, 0(\.\d+)?\)|transparent/);
  const offset = await page.locator('#f-tech-lb').evaluate((l) => getComputedStyle(l.parentElement!).outlineOffset);
  expect(parseFloat(offset)).toBeLessThanOrEqual(0);
});

test('disabled options stay reachable by keyboard but cannot be chosen', async ({ page }) => {
  await page.goto('/proyectos/?company=travelier');
  const industry = page.getByRole('combobox', { name: /Rubro/ });
  await industry.focus();
  await page.keyboard.press('ArrowDown');
  await expect(industry).toHaveAttribute('aria-expanded', 'true');
  const total = await page.locator('#f-industry-lb [role="option"]').count();
  // The host of aria-activedescendant: the search field when the list has one, else the combobox.
  const activeIsDisabled = () =>
    page.evaluate(() => {
      const host = document.activeElement;
      const id = host?.getAttribute('aria-activedescendant');
      return id ? document.getElementById(id)?.getAttribute('aria-disabled') === 'true' : false;
    });
  let reached = false;
  for (let i = 0; i < total && !reached; i++) {
    await page.keyboard.press('ArrowDown');
    reached = await activeIsDisabled();
  }
  expect(reached).toBe(true);
  await page.keyboard.press('Enter');
  await expect(industry).toHaveAccessibleName('Rubro Todos');
  await expect(page).not.toHaveURL(/industry=/);
});

test('cards hidden by a filter are fully visible once the filter is cleared', async ({ page }) => {
  await page.goto('/proyectos/?company=travelier');
  await expect(page.locator('[data-count]')).toHaveText('1 proyecto');
  await page.getByRole('button', { name: /Limpiar filtros/ }).click();
  const items = page.locator('[data-item]');
  const n = await items.count();
  expect(n).toBeGreaterThan(10);
  for (let i = 0; i < n; i++) {
    const item = items.nth(i);
    await item.scrollIntoViewIfNeeded();
    await expect(item).toBeVisible();
    await expect.poll(() => item.evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1);
  }
});
