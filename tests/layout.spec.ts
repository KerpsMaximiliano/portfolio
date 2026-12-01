import { test, expect } from './fixtures';
import type { Page } from '@playwright/test';

/** Distinct row tops of the visible children of every match (chips, cells…). */
const rowsPer = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((lists) =>
    lists.map((ul) => {
      const tops = [...ul.children]
        .filter((li) => getComputedStyle(li).display !== 'none')
        .map((li) => Math.round(li.getBoundingClientRect().top));
      return new Set(tops).size;
    }),
  );

test('project cards: tech chips never take more than two rows', async ({ page, isMobile }) => {
  const widths = isMobile ? [undefined] : [900, 1024, 1280, 1440, 1920];
  for (const width of widths) {
    if (width) await page.setViewportSize({ width, height: 900 });
    for (const route of ['/', '/proyectos/', '/en/', '/experiencia/freelance/']) {
      await page.goto(route);
      const rows = await rowsPer(page, '.project-card .chips');
      expect(rows.length, route).toBeGreaterThan(0);
      for (const r of rows) expect(r, `${route} at ${width ?? 'mobile'}`).toBeLessThanOrEqual(2);
    }
  }
});

test('project cards: date and link never break inside', async ({ page }) => {
  for (const route of ['/', '/experiencia/kanddys/', '/experiencia/i2t/']) {
    await page.goto(route);
    const heights = await page.locator('.project-card .foot > *').evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight))),
    );
    for (const h of heights) expect(h, route).toBeLessThanOrEqual(1);
  }
});

test('stats: every value in a row starts on the same line, even when a label wraps', async ({ page }) => {
  for (const route of ['/', '/experiencia/', '/experiencia/aisa/', '/experiencia/travelier/']) {
    await page.goto(route);
    const misaligned = await page.locator('.stats').evaluateAll((lists) =>
      lists.flatMap((dl) => {
        const byRow = new Map<number, number[]>();
        for (const cell of dl.children) {
          const top = Math.round(cell.getBoundingClientRect().top);
          const dd = cell.querySelector('dd')!;
          byRow.set(top, [...(byRow.get(top) ?? []), Math.round(dd.getBoundingClientRect().top)]);
        }
        return [...byRow.values()].filter((tops) => new Set(tops).size > 1);
      }),
    );
    expect(misaligned, route).toEqual([]);
  }
});

test('home: the career heading stays in view while the timeline scrolls', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Stacked layout on phones: nothing to pin.');
  await page.goto('/');
  const head = page.locator('#experience .split-head');
  await head.scrollIntoViewIfNeeded();
  const before = (await head.boundingBox())!.y;
  await page.mouse.wheel(0, 300);
  await expect.poll(async () => Math.round((await head.boundingBox())!.y)).toBeLessThan(before);
  const pinned = Math.round((await head.boundingBox())!.y);
  await page.mouse.wheel(0, 150);
  await expect.poll(async () => Math.round((await head.boundingBox())!.y)).toBe(pinned);
});

test('home: "Ver más" closes the AI and education cards at the bottom right', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Same rule, checked once on desktop.');
  await page.goto('/');
  for (const card of await page.locator('#more .teaser').all()) {
    const c = (await card.boundingBox())!;
    const b = (await card.locator('.fake-btn').boundingBox())!;
    expect(c.x + c.width - (b.x + b.width)).toBeLessThan(48);
    expect(c.y + c.height - (b.y + b.height)).toBeLessThan(48);
  }
});

test('company pages: a lone project gets its own band; a very large stack gets the band instead', async ({ page }) => {
  await page.goto('/experiencia/kanddys/');
  await expect(page.locator('section#project .project-card')).toHaveCount(1);
  await expect(page.locator('.ph-aside #stack')).toHaveCount(1);

  await page.goto('/experiencia/aisa/');
  await expect(page.locator('.ph-aside #project .project-card')).toHaveCount(1);
  await expect(page.locator('section#stack .groups-wide')).toHaveCount(1);
  await expect(page.locator('section#stack .group').last().locator('h3')).toHaveText('Gestión');
});

test('english pages: no Spanish product words in project names or palette names', async ({ page }) => {
  await page.goto('/en/experience/freelance/');
  await expect(page.locator('main')).not.toContainText('Administración');
  await expect(page.locator('main')).not.toContainText('Consultoría');
  await page.goto('/en/projects/laia/');
  await expect(page.locator('main')).not.toContainText('Maps y Routes');
});

test('contact: channels and details span the full container width; the email never wraps', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop layout');
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of ['/contacto/', '/en/contact/']) {
    await page.goto(path);
    // The grid's content box against the outer edges of its two columns.
    const box = await page.locator('#intro .ph-grid').evaluate((el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return { left: r.left + parseFloat(cs.paddingLeft), right: r.right - parseFloat(cs.paddingRight) };
    });
    const main = await page.locator('#intro .ph-main').boundingBox();
    const card = await page.locator('#intro .contact-card').boundingBox();
    expect(Math.abs(main!.x - box.left)).toBeLessThan(2);
    expect(Math.abs(card!.x + card!.width - box.right)).toBeLessThan(2);
    const lines = await page.locator('#intro [data-email] [data-text]').evaluate((el) => el.getClientRects().length);
    expect(lines).toBe(1);
  }
});

test('contact: the home section and the contact page share the same channels and details card', async ({ page }) => {
  for (const [path, level] of [['/', 'H3'], ['/contacto/', 'H2']] as const) {
    await page.goto(path);
    const card = page.locator('.contact-card');
    await expect(card).toHaveCount(1);
    expect(await card.evaluate((el) => el.tagName)).toBe('SECTION');
    expect(await card.locator('#contact-details').evaluate((el) => el.tagName)).toBe(level);
    // Languages as a two-item list, not one run-on line.
    await expect(card.locator('.langs li')).toHaveCount(2);
    await expect(page.locator('main [data-email]')).toHaveCount(1);
  }
});

test('impact: team size is a neutral metric, not a win (no percentage, no check mark)', async ({ page }) => {
  await page.goto('/experiencia/aisa/');
  const team = page.locator('.metric.neutral');
  await expect(team).toHaveCount(1);
  await expect(team.locator('.drop')).toHaveCount(0);
  await expect(team.locator('.sym')).toHaveCount(0);
  await expect(page.locator('#impact')).toContainText('5 personas sostienen MUVIN');
});

test('formación: certificates grouped by technology, each group in the rail; filters hide empty groups', async ({ page }) => {
  await page.goto('/formacion/');
  const groups = page.locator('[data-cert-group]');
  expect(await groups.count()).toBeGreaterThan(3);
  const ids = await groups.evaluateAll((gs) => gs.map((g) => g.id));
  for (const id of ids) await expect(page.locator(`[data-rail] a[href="#${id}"]`)).toHaveCount(1);
  await page.locator('button.bar[data-topic="angular"]').click();
  await expect(page.locator('#certs-angular')).toBeVisible();
  await expect(page.locator('[data-cert-group]:visible')).toHaveCount(1);
  // The rail follows: hidden groups lose their entry, the visible one keeps it.
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator('[data-rail] a[href="#certs-angular"]')).toBeVisible();
  const hiddenId = ids.find((id) => id !== 'certs-angular')!;
  await expect(page.locator(`[data-rail] a[href="#${hiddenId}"]`)).toBeHidden();
  // Clearing the topic brings every entry back.
  await page.locator('button.bar[data-topic="angular"]').click();
  await expect(page.locator(`[data-rail] a[href="#${hiddenId}"]`)).toBeVisible();
});
