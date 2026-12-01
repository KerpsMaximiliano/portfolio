import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Key routes in both languages. All run on desktop; MOBILE_ROUTES also on mobile. */
const ROUTES = [
  '/',
  '/experiencia/',
  '/experiencia/aisa/',
  '/experiencia/freelance/',
  '/experiencia/ies/',
  '/tecnologias/gestion/team-sizing/',
  '/proyectos/',
  '/proyectos/laia/',
  '/proyectos/muvin/',
  '/tecnologias/',
  '/tecnologias/frameworks/angular/',
  '/tecnologias/librerias/',
  '/ia/',
  '/formacion/',
  '/contacto/',
  '/en/',
  '/en/experience/aisa/',
  '/en/projects/terraz/',
  '/en/ai/',
  '/en/contact/',
  '/en/technologies/',
];

const MOBILE_ROUTES = new Set(['/', '/proyectos/muvin/', '/tecnologias/', '/en/experience/aisa/']);

for (const scheme of ['light', 'dark'] as const) {
  test.describe(`axe (${scheme})`, () => {
    test.use({ colorScheme: scheme });

    for (const route of ROUTES) {
      test(`${route} has no WCAG 2.2 A/AA violations`, async ({ page, isMobile }) => {
        test.skip(isMobile && !MOBILE_ROUTES.has(route), 'axe on mobile runs on a few key routes only');
        await page.goto(route);
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        const summary = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
        expect(summary).toEqual([]);
      });
    }
  });
}

test('404 pages are served per language', async ({ page }) => {
  const es = await page.goto('/no-existe/');
  expect(es?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Esta página no existe');
  expect((await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()).violations).toEqual([]);

  const en = await page.goto('/en/does-not-exist/');
  expect(en?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('This page does not exist');
});
