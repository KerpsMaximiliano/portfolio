/**
 * Sections below the first screen skip rendering until seen
 * (content-visibility: auto). These checks cover what that could break:
 * printing, reveals above a #hash or a jump, the restored scroll position on
 * reload and back/forward, and shared-element transitions into a page.
 */
import { test, expect } from './fixtures';
import type { Page } from '@playwright/test';

test.beforeEach(({}, info) => {
  test.skip(info.project.name !== 'desktop', 'desktop');
});

/** Index of the first section reaching into the viewport, and how far into it the viewport starts. */
const anchor = (page: Page) =>
  page.evaluate(() => {
    const list = [...document.querySelectorAll<HTMLElement>('main > section')];
    const i = list.findIndex((s) => s.getBoundingClientRect().bottom > 0);
    return { i, offset: Math.round(-list[i]!.getBoundingClientRect().top) };
  });

/** Reveal elements in sections entirely above the viewport that are not revealed. */
const hiddenAbove = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('main > section')]
      .filter((s) => s.getBoundingClientRect().bottom <= 0)
      .flatMap((s) => [...s.querySelectorAll<HTMLElement>('.reveal')])
      .filter((el) => !el.classList.contains('in'))
      .map((el) => el.className),
  );

test('printing renders every section', async ({ page }) => {
  await page.goto('/');
  await page.emulateMedia({ media: 'print' });
  const values = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('main > section.section')].map((s) => getComputedStyle(s).contentVisibility),
  );
  expect(values.length).toBeGreaterThan(3);
  expect(new Set(values)).toEqual(new Set(['visible']));
});

for (const hash of ['#more', '#tech']) {
  test(`landing on /${hash}: everything above it is already revealed`, async ({ page }) => {
    await page.goto(`/${hash}`);
    await page.waitForLoadState('load');
    await expect.poll(() => hiddenAbove(page)).toEqual([]);
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
  });
}

test('jumping to the end reveals everything passed over', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('End');
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(1000);
  await expect.poll(() => hiddenAbove(page)).toEqual([]);
});

test('reload and back/forward render every section (html.cv-off); a first visit does not', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.classList.contains('cv-off'))).toBe(false);
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.classList.contains('cv-off'))).toBe(true);
  await page.goto('/contacto/');
  await page.goBack();
  await page.waitForURL('**/');
  const state = await page.evaluate(() => ({
    cvOff: document.documentElement.classList.contains('cv-off'),
    // A restore from the back/forward cache keeps the page as it was: no reload, no class needed.
    restored: (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming).type,
  }));
  expect(state.cvOff || state.restored !== 'back_forward').toBe(true);
});

test('back after jumping to the end returns to the same content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('End');
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(1000);
  await page.waitForTimeout(300);
  const before = await anchor(page);
  await page.goto('/contacto/');
  await page.goBack();
  await page.waitForURL('**/');
  await page.waitForLoadState('load');
  await expect.poll(async () => (await anchor(page)).i).toBe(before.i);
  const after = await anchor(page);
  expect(Math.abs(after.offset - before.offset)).toBeLessThan(40);
});

test('project cover transition: list to project page, the cover morphs and the transition finishes', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'no-preference' });
  await page.addInitScript(() => {
    addEventListener('pagereveal', (e) => {
      const v = (e as Event & { viewTransition?: ViewTransition }).viewTransition;
      if (!v) return;
      const w = window as unknown as { __vt: { pseudos: string[]; done: boolean } };
      w.__vt = { pseudos: [], done: false };
      v.ready
        .then(() => {
          w.__vt.pseudos = document.getAnimations().map((a) => (a.effect as KeyframeEffect | null)?.pseudoElement ?? '');
        })
        .catch(() => {});
      v.finished.then(() => (w.__vt.done = true)).catch(() => {});
    });
  });
  await page.goto('/proyectos/');
  test.skip(!(await page.evaluate(() => 'onpagereveal' in window)), 'no cross-document view transitions');
  const card = page.locator('a[href="/proyectos/muvin/"]').first();
  await card.scrollIntoViewIfNeeded();
  await card.click();
  await page.waitForURL('**/proyectos/muvin/');
  const vt = () => page.evaluate(() => (window as unknown as { __vt?: { pseudos: string[]; done: boolean } }).__vt);
  await expect.poll(async () => (await vt())?.done, { timeout: 15_000 }).toBe(true);
  const { pseudos } = (await vt())!;
  expect(pseudos).toContain('::view-transition-old(vt-muvin)');
  expect(pseudos).toContain('::view-transition-new(vt-muvin)');
  await page.close();
});
