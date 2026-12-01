import { test, expect } from '@playwright/test';

/**
 * Small and medium screens: the header menu sheet, the diagram bottom sheet,
 * and layouts that must use the full width (no horizontal overflow, no
 * half-empty blocks). Runs on the mobile project; the tablet widths are set
 * explicitly.
 */

const ROUTES = [
  '/',
  '/experiencia/',
  '/experiencia/aisa/',
  '/proyectos/',
  '/proyectos/muvin/',
  '/tecnologias/',
  '/tecnologias/frameworks/angular/',
  '/ia/',
  '/formacion/',
  '/contacto/',
  '/en/',
];

test.describe('header menu sheet', () => {
  test('opens from the menu button, moves focus in, locks the page and closes with Esc', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'the menu sheet is for narrow screens');
    await page.goto('/proyectos/');
    const btn = page.locator('[data-menu-btn]');
    const sheet = page.locator('#site-menu');
    await expect(btn).toBeVisible();
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    await expect(sheet).toBeHidden();

    await btn.click();
    await expect(btn).toHaveAttribute('aria-expanded', 'true');
    await expect(sheet).toBeVisible();
    // Focus lands on the current page's link.
    await expect(page.locator('#site-menu a[aria-current="page"]')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.classList.contains('scroll-lock'))).toBe(true);
    expect(await page.locator('main').evaluate((m) => m.closest('[inert]') !== null)).toBe(true);
    // Preferences live in the sheet.
    for (const sel of ['#sound-toggle', '#theme-toggle', '#palette-toggle', '#site-menu a.lang']) {
      await expect(page.locator(sel)).toBeVisible();
    }

    await page.keyboard.press('Escape');
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    await expect(sheet).toBeHidden();
    await expect(btn).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.classList.contains('scroll-lock'))).toBe(false);
    expect(await page.locator('main').evaluate((m) => m.closest('[inert]') !== null)).toBe(false);
  });

  test('Esc inside the palette list closes the list first, then the sheet', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'the menu sheet is for narrow screens');
    await page.goto('/');
    await page.locator('[data-menu-btn]').click();
    await page.locator('#palette-toggle').click();
    await expect(page.locator('#palette-menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#palette-menu')).toBeHidden();
    await expect(page.locator('#site-menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#site-menu')).toBeHidden();
  });

  test('following a link closes the sheet before the next page loads', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'the menu sheet is for narrow screens');
    await page.goto('/');
    await page.locator('[data-menu-btn]').click();
    // Keep the navigation from completing, so the state checked is this page's.
    await page.evaluate(() =>
      document.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('#site-menu a[href]')) e.preventDefault();
      }),
    );
    await page.locator('#site-menu nav a').nth(1).click();
    await expect(page.locator('#site-menu')).toBeHidden();
    await expect(page.locator('[data-menu-btn]')).toHaveAttribute('aria-expanded', 'false');
    expect(await page.evaluate(() => document.documentElement.classList.contains('scroll-lock'))).toBe(false);
    // Nothing the sheet made inert stays so (the hidden floating back-to-top manages its own).
    expect(await page.locator('[inert]:not([data-top-float])').count()).toBe(0);
  });

  test('widening past the breakpoint closes the sheet and the palette list, and frees the page', async ({ page, isMobile }) => {
    test.skip(isMobile, 'widths set explicitly');
    await page.setViewportSize({ width: 800, height: 800 });
    await page.goto('/');
    await page.locator('[data-menu-btn]').click();
    await page.locator('#palette-toggle').click();
    await expect(page.locator('#palette-menu')).toBeVisible();
    await page.setViewportSize({ width: 1200, height: 800 });
    await expect(page.locator('[data-menu-btn]')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#palette-toggle')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#palette-menu')).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.classList.contains('scroll-lock'))).toBe(false);
    // Nothing the sheet made inert stays so (the hidden floating back-to-top manages its own).
    expect(await page.locator('[inert]:not([data-top-float])').count()).toBe(0);
  });

  test('Ctrl+K with the sheet open closes it and opens search', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'the menu sheet is for narrow screens');
    await page.goto('/');
    await page.locator('[data-menu-btn]').click();
    await expect(page.locator('#site-menu')).toBeVisible();
    await page.keyboard.press('Control+k');
    await expect(page.locator('[data-menu-btn]')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#site-menu')).toBeHidden();
    await expect(page.getByRole('dialog').first()).toBeVisible();
  });

  test('the header is one row from phones to wide desktops, in both languages', async ({ page, isMobile }) => {
    test.skip(isMobile, 'widths set explicitly');
    for (const width of [360, 414, 768, 1024, 1056, 1200, 1248, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      for (const route of ['/', '/en/']) {
        await page.goto(route);
        // One row of 2.75rem controls plus padding; a second row would add another ~44px.
        const h = await page.locator('.site-header').evaluate((el) => el.getBoundingClientRect().height);
        expect(h, `${route} at ${width}`).toBeLessThan(76);
        // The nav is either inline (wide) or behind the menu button (narrow), never both or neither.
        const inline = await page.locator('.site-header nav').isVisible();
        const button = await page.locator('[data-menu-btn]').isVisible();
        expect(inline !== button, `${route} at ${width}`).toBe(true);
      }
    }
  });
});

test.describe('architecture diagram bottom sheet', () => {
  test('a tapped component opens its decision in a modal sheet; Esc and a tap outside close it', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'the sheet replaces the side panel on narrow screens');
    await page.goto('/proyectos/muvin/');
    const node = page.locator('[data-diagram] [data-node]').nth(2);
    const name = (await node.locator('.name').textContent())?.trim() ?? '';
    const sheet = page.locator('[data-sheet]');
    await expect(page.locator('[data-detail]')).toBeHidden();

    await node.click();
    await expect(sheet).toBeVisible();
    expect(await sheet.evaluate((d) => (d as HTMLDialogElement).open && d.matches(':modal'))).toBe(true);
    await expect(sheet.locator('[data-d-name]')).toHaveText(name);
    await expect(sheet.locator('[data-sheet-close]')).toBeFocused();
    // The sheet sits at the bottom of the screen.
    const box = await sheet.boundingBox();
    const vh = page.viewportSize()!.height;
    expect(Math.round((box?.y ?? 0) + (box?.height ?? 0))).toBeGreaterThanOrEqual(vh - 1);

    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(node).toBeFocused();

    await node.click();
    await expect(sheet).toBeVisible();
    await page.mouse.click(10, 80);
    await expect(sheet).toBeHidden();

    await node.click();
    await sheet.locator('[data-sheet-close]').click();
    await expect(sheet).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.classList.contains('scroll-lock'))).toBe(false);
  });

  test('widening past the breakpoint with the sheet open closes it and frees the page', async ({ page, isMobile }) => {
    test.skip(isMobile, 'widths set explicitly');
    await page.setViewportSize({ width: 800, height: 800 });
    await page.goto('/proyectos/muvin/');
    const sheet = page.locator('[data-sheet]');
    await page.locator('[data-diagram] [data-node]').nth(2).click();
    await expect(sheet).toBeVisible();
    await page.setViewportSize({ width: 1300, height: 800 });
    await expect(sheet).toBeHidden();
    expect(await sheet.evaluate((d) => (d as HTMLDialogElement).open)).toBe(false);
    expect(await page.evaluate(() => document.documentElement.classList.contains('scroll-lock'))).toBe(false);
    await expect(page.locator('[data-detail]')).toBeVisible();
  });

  test('wide screens keep the side panel and never open the sheet', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop');
    await page.goto('/proyectos/muvin/');
    await page.locator('[data-diagram] [data-node]').nth(2).click();
    await expect(page.locator('[data-detail]')).toBeVisible();
    await expect(page.locator('[data-sheet]')).toBeHidden();
  });
});

test.describe('full-width layouts on narrow screens', () => {
  for (const width of [360, 414, 768]) {
    test(`no horizontal overflow at ${width}px`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'widths set explicitly');
      await page.setViewportSize({ width, height: 800 });
      for (const route of ROUTES) {
        await page.goto(route);
        const { sw, cw } = await page.evaluate(() => ({
          sw: document.documentElement.scrollWidth,
          cw: document.documentElement.clientWidth,
        }));
        expect(sw, `${route} at ${width}`).toBeLessThanOrEqual(cw);
      }
    });
  }

  test('the technologies index, footer lists and short stats use the full width', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phone layout');
    await page.goto('/tecnologias/');
    const jump = await page.locator('.jump').evaluate((el) => {
      const c = el.closest('.container')!;
      const cs = getComputedStyle(c);
      const inner = c.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const cols = new Set([...el.querySelectorAll('li')].map((li) => Math.round(li.getBoundingClientRect().left))).size;
      return { ratio: el.getBoundingClientRect().width / inner, cols };
    });
    expect(jump.ratio).toBeGreaterThan(0.98);
    expect(jump.cols).toBe(2);

    // Footer: the two link lists side by side.
    const lists = await page.locator('.site-footer .grid > :not(.identity)').evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().top)),
    );
    expect(lists.length).toBe(2);
    expect(lists[0]).toBe(lists[1]);

    // Three short counts on one row.
    await page.goto('/proyectos/');
    const rows = await page
      .locator('.stats[data-n="3"]')
      .first()
      .evaluate((dl) => new Set([...dl.children].map((c) => Math.round(c.getBoundingClientRect().top))).size);
    expect(rows).toBe(1);
  });
});
