import { test, expect } from '@playwright/test';

test('the MUVIN diagram is also on the AISA page, and selecting a node explains it', async ({ page }) => {
  await page.goto('/experiencia/aisa/');
  const figure = page.locator('#architecture figure[data-diagram]');
  await expect(figure).toBeVisible();
  await figure.locator('button[data-node="worker"]').click();
  await expect(figure.locator('[data-detail] [data-d-why]')).toContainText('se encola');
  await expect(page.locator('#architecture').getByRole('link', { name: 'Ver proyecto' })).toHaveAttribute('href', '/proyectos/muvin/');
});

test('home links to the interactive architecture', async ({ page }) => {
  await page.goto('/');
  await page.locator('#impact').getByRole('link', { name: 'Explorar la arquitectura' }).click();
  await expect(page).toHaveURL(/\/proyectos\/muvin\/#architecture$/);
});

for (const [route, node, text] of [
  ['/proyectos/travelier/', 'mobile', 'Ionic y Capacitor'],
  ['/proyectos/laia/', 'maps', 'Google Maps y Routes'],
  ['/en/projects/laia/', 'bff', 'Backend for Frontend'],
] as const) {
  test(`diagram on ${route}`, async ({ page }) => {
    await page.goto(route);
    const figure = page.locator('figure[data-diagram]');
    await expect(figure).toHaveCount(1);
    await figure.locator(`button[data-node="${node}"]`).focus();
    await expect(figure.locator(`button[data-node="${node}"]`)).toHaveAttribute('aria-pressed', 'true');
    await expect(figure.locator('[data-detail] [data-d-why]')).toContainText(text);
  });
}

test('diagram ids are unique per page', async ({ page }) => {
  for (const route of ['/experiencia/aisa/', '/experiencia/kanddys/', '/proyectos/muvin/']) {
    await page.goto(route);
    const ids = await page.locator('[id]').evaluateAll((els) => els.map((e) => e.id));
    expect(ids.length, route).toBe(new Set(ids).size);
  }
});
