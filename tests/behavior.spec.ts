import { existsSync } from 'node:fs';
import { test, expect, isAnalyticsNoise } from './fixtures';
import type { Page } from '@playwright/test';

/** The CV is optional: no PDF in public/cv/ means no CV link anywhere. */
const HAS_CV = existsSync('public/cv/maximiliano-kerps-cv.pdf');

/** Collects console errors (CSP violations show up there). */
const trackErrors = (page: Page) => {
  const errors: string[] = [];
  page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
};

test('no console errors or CSP violations on key pages', async ({ page }) => {
  // Cloudflare Web Analytics: the CSP must let its beacon load, but from
  // localhost its reports fail CORS, so an empty stand-in replaces it here.
  const beacons: string[] = [];
  await page.route('https://static.cloudflareinsights.com/**', (route) => {
    beacons.push(route.request().url());
    return route.fulfill({ contentType: 'text/javascript', body: '' });
  });
  const errors = trackErrors(page);
  for (const route of ['/', '/proyectos/laia/', '/proyectos/muvin/', '/formacion/', '/contacto/', '/en/']) {
    await page.goto(route);
    await page.waitForLoadState('networkidle');
  }
  expect(errors).toEqual([]);
  expect(beacons.length).toBeGreaterThan(0);
});

test('only the first section fills the screen; the others size to their content', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop layout');
  await page.setViewportSize({ width: 1920, height: 1080 });
  for (const route of ['/', '/experiencia/i2t/', '/tecnologias/frameworks/nestjs/']) {
    await page.goto(route);
    const { first, header, forced } = await page.evaluate(() => {
      const [s0, ...rest] = [...document.querySelectorAll<HTMLElement>('main > section, main > div > section')];
      return {
        first: s0!.getBoundingClientRect().height,
        header: document.querySelector('.site-header')!.getBoundingClientRect().height,
        // A later section with a min-height of half a screen or more is a forced full-height screen.
        forced: rest.filter((s) => parseFloat(getComputedStyle(s).minHeight) >= innerHeight * 0.5).map((s) => s.id),
      };
    });
    // One complete first view: the opening section fills the viewport under the header.
    expect(first, route).toBeGreaterThanOrEqual(1080 - header - 1);
    expect(forced, route).toEqual([]);
  }
});

test('the projects listing starts on the first screen: its short intro does not fill it', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop layout');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/proyectos/');
  const listTop = await page.evaluate(() => document.getElementById('list')!.getBoundingClientRect().top);
  expect(listTop).toBeLessThan(1080 * 0.75);
});

test('404 fills the viewport', async ({ page }) => {
  await page.goto('/no-existe/');
  const ok = await page.evaluate(() => document.querySelector('main > section')!.getBoundingClientRect().bottom >= innerHeight - 1);
  expect(ok).toBe(true);
});

test('scrolling is never assisted: no snapping, anchors are plain links', async ({ browser, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, reducedMotion });
    await page.goto('/');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType)).toBe('none');
    // Arrival (a restored or #hash scroll) is instant; in-page jumps are smooth after the first interaction.
    const behavior = () => page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
    expect(await behavior()).toBe('auto');
    await page.keyboard.press('Shift');
    expect(await behavior()).toBe(reducedMotion === 'reduce' ? 'auto' : 'smooth');
    // The scroll link is a plain anchor: the URL takes the hash, as with any native jump.
    await page.locator('#hero .scroll-hint').click();
    await expect(page).toHaveURL(/#impact$/);
    await page.close();
  }
});

/** Waits until the (possibly smooth) native scroll has stopped. */
const scrollSettled = async (page: Page) => {
  let last = -1;
  await expect
    .poll(async () => {
      const y = await page.evaluate(() => new Promise<number>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(scrollY)))));
      const same = y === last;
      last = y;
      return same;
    }, { timeout: 10_000, intervals: [120] })
    .toBe(true);
};

const landing = (page: Page, id: string) =>
  page.evaluate((id) => ({
    top: document.getElementById(id)!.getBoundingClientRect().top,
    header: document.querySelector('.site-header')!.getBoundingClientRect().bottom,
    atEnd: Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1,
  }), id);

const RAIL_ROUTES = ['/', '/experiencia/aisa/', '/proyectos/muvin/', '/tecnologias/', '/ia/', '/en/education/'];

/*
 * Clicks every rail link of several pages and checks the target is never
 * hidden under the sticky header. One test per page and setting (instant
 * scrolling at two desktop sizes; smooth scrolling, which lands on the same
 * spot and only adds waiting, on one page), so each stays short and they run
 * in parallel.
 */
const ANCHOR_RUNS = [
  { reducedMotion: 'reduce', viewport: { width: 1920, height: 1080 }, routes: RAIL_ROUTES },
  // The certificate groups add many rail entries: their page is checked at one size only.
  { reducedMotion: 'reduce', viewport: { width: 1366, height: 768 }, routes: RAIL_ROUTES.filter((r) => r !== '/en/education/') },
  { reducedMotion: 'no-preference', viewport: { width: 1366, height: 768 }, routes: ['/experiencia/aisa/'] },
] as const;

for (const { reducedMotion, viewport, routes } of ANCHOR_RUNS) {
  test.describe(`anchor targets land below the header (${viewport.width}px, motion: ${reducedMotion})`, () => {
    test.use({ viewport, reducedMotion });
    for (const route of routes) {
      test(route, async ({ page, isMobile }) => {
        test.skip(isMobile, 'the rail is desktop only');
        await page.goto(route);
        const rail = page.locator('[data-rail]');
        const ids = await rail.locator('[data-rail-item]').evaluateAll((as) => as.map((a) => (a as HTMLElement).dataset.railItem!));
        for (const id of [...ids.slice(1), ids[0]!]) {
          await rail.locator(`[data-rail-item="${id}"]`).click();
          await scrollSettled(page);
          const { top, header, atEnd } = await landing(page, id);
          // Never under the header; right under it unless the page ran out of room below.
          expect(top, `${route}#${id}`).toBeGreaterThanOrEqual(header - 1);
          if (!atEnd) expect(top, `${route}#${id}`).toBeLessThanOrEqual(header + 30);
        }
      });
    }
  });
}

test('section rail stops above the footer at the end of the page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the rail is desktop only');
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/experiencia/aisa/');
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect
    .poll(() =>
      page.evaluate(
        () => document.querySelector('[data-rail]')!.getBoundingClientRect().bottom <= document.querySelector('.site-footer')!.getBoundingClientRect().top,
      ),
    )
    .toBe(true);
});

test('revealed content never hides again (back to top, fast scrolling)', async ({ browser, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'no-preference' });
  await page.goto('/');
  // Elements on screen that are still waiting to be revealed.
  const hiddenInView = () =>
    page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('.reveal')].filter((el) => {
        const r = el.getBoundingClientRect();
        // Clearly in view: well above the script's REVEAL_MARGIN (12%), with slack.
        return r.bottom > 0 && r.top < innerHeight * 0.8 && r.height > 0 && !el.classList.contains('in');
      }).length,
    );
  await expect.poll(hiddenInView).toBe(0);
  // Fling to the end in a few big jumps, then back to the top with the footer link.
  for (const f of [0.33, 0.66, 1]) {
    await page.evaluate((f) => scrollTo({ top: document.documentElement.scrollHeight * f, behavior: 'instant' }), f);
    await expect.poll(hiddenInView).toBe(0);
  }
  await page.locator('.site-footer .top').click();
  await scrollSettled(page);
  expect(await page.evaluate(() => scrollY)).toBeLessThan(5);
  await expect.poll(hiddenInView).toBe(0);
  // Everything passed on the way stays revealed.
  expect(await page.evaluate(() => document.querySelectorAll('.reveal:not(.in)').length)).toBe(0);
  await page.close();
});

test('reveals stagger in reading order: left to right within a row, whatever the grid', async ({ browser, isMobile }) => {
  test.skip(isMobile, 'desktop grid');
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  await page.goto('/tecnologias/');
  // Scroll slowly, as a reader would, so rows enter a few at a time; wait for each step to be observed.
  for (let y = 120; y <= 2400; y += 120) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), y);
    await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(Math.min(y, await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)));
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  }
  // Within one reveal batch (the stagger restarts per batch), delays follow reading order:
  // rows top to bottom (same row = tops within the script's 24 px), then left to right.
  const batches = await page.evaluate(() => {
    const ROW = 24;
    const groups = new Map<string, Array<{ top: number; left: number; d: number }>>();
    for (const el of document.querySelectorAll<HTMLElement>('.reveal[data-rv-batch]')) {
      const r = el.getBoundingClientRect();
      const item = { top: r.top + scrollY, left: r.left, d: parseFloat(el.style.getPropertyValue('--rv-d')) || 0 };
      groups.set(el.dataset.rvBatch!, [...(groups.get(el.dataset.rvBatch!) ?? []), item]);
    }
    return [...groups.values()]
      .filter((g) => g.length > 1)
      .map((g) => g.sort((a, b) => (Math.abs(a.top - b.top) > ROW ? a.top - b.top : a.left - b.left)).map((x) => x.d));
  });
  expect(batches.length).toBeGreaterThan(0);
  for (const delays of batches) expect(delays).toEqual([...delays].sort((a, b) => a - b));
  await page.close();
});

test('a page reached through a view transition skips the hero entrance (no invisible first frame)', async ({ browser, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'no-preference' });
  await page.goto('/experiencia/');
  const supported = await page.evaluate(() => 'onpagereveal' in window);
  test.skip(!supported, 'no cross-document view transitions');
  await page.locator('a.brand').click();
  await page.waitForURL('**/');
  // After the transition the hero is marked .entered and vt-in is dropped, so it never lingers.
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('.enter.entered, .rise.entered').length)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.classList.contains('vt-in'))).toBe(false);
  const running = await page.evaluate(() => [...document.querySelectorAll('.enter, .rise')].flatMap((el) => el.getAnimations()).length);
  expect(running).toBe(0);
  await page.close();
});

test('a stalled entrance animation is finished, so its content never stays hidden', async ({ browser, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'no-preference' });
  await page.goto('/');
  // A deterministic stall: a fresh element running the `enter` keyframes,
  // frozen on its first (invisible) frame, as a view transition or a
  // background tab can leave one. Then nudge the safety net with a scroll.
  await page.evaluate(() => {
    const el = document.createElement('p');
    el.dataset.stalled = '';
    el.textContent = 'stalled';
    el.style.animation = 'enter 600ms ease-out both paused';
    document.getElementById('main')!.prepend(el);
  });
  const frozen = await page.locator('[data-stalled]').evaluate((el) => {
    const a = el.getAnimations().find((x) => x instanceof CSSAnimation && x.animationName === 'enter');
    dispatchEvent(new Event('scroll'));
    return a?.playState === 'paused' && Number(getComputedStyle(el).opacity) < 1;
  });
  expect(frozen).toBe(true);
  // SETTLE_MS (2.5 s, scripts/reveal.ts) after the last scroll, plus a wide margin for loaded runners.
  await expect
    .poll(() => page.locator('[data-stalled]').evaluate((el) => Number(getComputedStyle(el).opacity)), { timeout: 8_000 })
    .toBe(1);
  await page.close();
});

test('section rail marks the section in view and shows its label', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the rail is desktop only');
  await page.goto('/');
  const rail = page.getByRole('navigation', { name: 'Secciones de esta página' });
  await expect(rail).toBeVisible();
  await page.evaluate(() => document.getElementById('tech')!.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const current = rail.getByRole('link', { name: 'Tecnologías' });
  await expect(current).toHaveAttribute('aria-current', 'location');
  await expect(rail.locator('[aria-current]')).toHaveCount(1);
  await expect(current.locator('.r-label')).toHaveCSS('opacity', '1');
});

test('every section rail starts with the first screen and marks it at load', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the rail is desktop only');
  const routes = [
    '/',
    '/experiencia/',
    '/experiencia/aisa/',
    '/proyectos/',
    '/proyectos/muvin/',
    '/tecnologias/',
    '/tecnologias/lenguajes/',
    '/tecnologias/lenguajes/typescript/',
    '/ia/',
    '/formacion/',
    '/en/technologies/',
  ];
  for (const route of routes) {
    await page.goto(route);
    const first = page.locator('[data-rail] [data-rail-item]').first();
    const id = (await first.getAttribute('data-rail-item'))!;
    // The first entry is the page's first section (home: hero; inner pages: intro).
    const firstSection = await page.evaluate(() => document.querySelector('main section[id]')?.id);
    expect(id, route).toBe(firstSection);
    await expect(first, route).toHaveAttribute('aria-current', 'location');
    await expect(page.locator('[data-rail] [aria-current]'), route).toHaveCount(1);
  }
});

test('section rail is hidden on narrow screens', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await page.goto('/');
  await expect(page.locator('[data-rail]')).toBeHidden();
});

test('theme button names its action and shows a tooltip that Esc hides', async ({ page, isMobile }) => {
  test.skip(isMobile, 'in the menu sheet a visible row label names each control instead of a tooltip');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const btn = page.locator('#theme-toggle');
  await expect(btn).toHaveAttribute('aria-label', 'Cambiar a tema oscuro');
  await btn.focus();
  await expect(btn.locator('.tip')).toBeVisible();
  await expect(btn.locator('.tip')).toHaveText('Cambiar a tema oscuro');
  await page.keyboard.press('Escape');
  await expect(btn.locator('.tip')).toBeHidden();
});

test('header nav: marking the current page never moves the other items', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the mobile nav is a list in the menu sheet');
  const positions = async () =>
    page.locator('.site-header .nav a').evaluateAll((links) => links.map((a) => Math.round(a.getBoundingClientRect().x * 10) / 10));
  await page.goto('/');
  const home = await positions();
  for (const path of ['/experiencia/', '/proyectos/', '/tecnologias/', '/ia/', '/formacion/', '/contacto/', '/proyectos/muvin/']) {
    await page.goto(path);
    expect(await positions(), path).toEqual(home);
  }
});

test('language button has a tooltip and an accessible name with its visible label', async ({ page, isMobile }) => {
  test.skip(isMobile, 'in the menu sheet a visible row label names each control instead of a tooltip');
  await page.goto('/');
  const lang = page.locator('a.lang');
  await expect(lang).toHaveAccessibleName('Read this page in English');
  await lang.hover();
  await expect(lang.locator('.tip')).toBeVisible();
});

test('company page: the current company is not a link', async ({ page }) => {
  await page.goto('/experiencia/aisa/');
  const list = page.locator('.company-list');
  const current = list.locator('[aria-current="page"]');
  await expect(current).toHaveCount(1);
  expect(await current.evaluate((el) => el.tagName)).toBe('SPAN');
  await expect(current).toContainText('Estás aquí');
  await expect(list.getByRole('link', { name: /AISA/ })).toHaveCount(0);
  await expect(list.getByRole('link')).toHaveCount(5);
});

test('the institute is never called a company', async ({ page }) => {
  await page.goto('/experiencia/ies/');
  await expect(page.locator('.org-type')).toHaveText('Instituto');
  await expect(page.getByRole('heading', { name: 'Empresas e instituciones' })).toBeVisible();
  await page.goto('/tecnologias/practicas/teaching/');
  await expect(page.locator('main').getByText(/^Empresas?$/)).toHaveCount(0);
});

test('key figures in role bullets are emphasized', async ({ page }) => {
  await page.goto('/experiencia/aisa/');
  await expect(page.locator('#did strong', { hasText: 'de 13 a 5 personas' })).toHaveCount(1);
  await expect(page.locator('#did')).not.toContainText('**');
});

test('experience page highlights the position in view', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the sticky index is desktop only');
  await page.goto('/experiencia/');
  await page.evaluate(() => document.getElementById('pos-kanddys')!.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(page.locator('#pos-kanddys')).toHaveClass(/is-active/);
  await expect(page.locator('[data-tl-link="kanddys"]')).toHaveAttribute('aria-current', 'true');
});

test('tech chip inside a project card opens the technology, not the project', async ({ page }) => {
  await page.goto('/proyectos/');
  const card = page.locator('article.project-card', { has: page.getByRole('link', { name: 'LaIA', exact: true }) });
  await card.getByRole('link', { name: 'Angular' }).first().click();
  await expect(page).toHaveURL(/\/tecnologias\/frameworks\/angular\/$/);
});

test('project card title opens the project', async ({ page }) => {
  await page.goto('/proyectos/');
  await page.getByRole('link', { name: 'Terraz', exact: true }).click();
  await expect(page).toHaveURL(/\/proyectos\/terraz\/$/);
});

test('screenshot viewer: open, navigate, counter, close and focus return', async ({ page }) => {
  await page.goto('/proyectos/laia/');
  const thumb = page.getByRole('button', { name: 'Ampliar captura 2' });
  await thumb.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('[data-lb-count]')).toHaveText('2 / 6');
  await expect(dialog.locator('.lb-title')).toContainText('LaIA');

  // Page behind is locked: no scrolling while the viewer is open.
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');

  await page.keyboard.press('ArrowRight');
  await expect(dialog.locator('[data-lb-count]')).toHaveText('3 / 6');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await expect(dialog.locator('[data-lb-count]')).toHaveText('1 / 6');

  // The image fits the viewport (no internal scroll).
  const fits = await dialog.locator('.lb-slide.is-current img').evaluate((img) => {
    const r = img.getBoundingClientRect();
    return r.bottom <= innerHeight && r.right <= innerWidth;
  });
  expect(fits).toBe(true);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: 'Ampliar captura 1' })).toBeFocused();
});

test('MUVIN diagram shows the decision behind a component', async ({ page }) => {
  await page.goto('/proyectos/muvin/');
  const worker = page.locator('button[data-node="worker"]');
  await worker.click();
  await expect(worker).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-detail] [data-d-why]')).toContainText('se encola');
});

test('external links open in a new tab with noopener and an accessible hint', async ({ page }) => {
  await page.goto('/formacion/');
  const credential = page.getByRole('link', { name: /Ver credencial/ }).first();
  await expect(credential).toHaveAttribute('target', '_blank');
  await expect(credential).toHaveAttribute('rel', /noopener/);
  await expect(credential).toContainText('(se abre en una pestaña nueva)');

  const all = await page.locator('a[href^="http"]').evaluateAll((links) =>
    (links as HTMLAnchorElement[]).filter((a) => !a.href.startsWith(location.origin)).map((a) => a.getAttribute('target')),
  );
  expect(all.every((t) => t === '_blank')).toBe(true);
});

test('project filters keep state in the URL', async ({ page }) => {
  await page.goto('/proyectos/?tech=nestjs');
  await expect(page.locator('[data-count]')).toHaveText('2 proyectos');
  await page.getByRole('button', { name: 'Limpiar filtros' }).click();
  await expect(page).not.toHaveURL(/tech=/);
});

test('without a CV PDF, no CV link is offered', async ({ page }) => {
  test.skip(HAS_CV, 'a CV PDF is published');
  for (const url of ['/', '/en/', '/contacto/']) {
    await page.goto(url);
    await expect(page.locator('a[href^="/cv/"]')).toHaveCount(0);
  }
});

test('each language offers one CV: its own, or the Spanish one labelled as such', async ({ page }) => {
  test.skip(!HAS_CV, 'no CV PDF is published');
  const cvLinks = () => page.locator('a[href^="/cv/"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')))]);
  await page.goto('/');
  expect(await cvLinks()).toEqual(['/cv/maximiliano-kerps-cv.pdf']);

  await page.goto('/en/');
  const href = (await cvLinks())[0] ?? '';
  expect(['/cv/maximiliano-kerps-cv-en.pdf', '/cv/maximiliano-kerps-cv.pdf']).toContain(href);
  expect(await cvLinks()).toHaveLength(1);
  const link = page.locator(`a[href="${href}"]`).first();
  if (href.endsWith('-en.pdf')) {
    await expect(link).toHaveAttribute('hreflang', /^en/);
  } else {
    await expect(link).toHaveAttribute('hreflang', /^es/);
    await expect(link).toContainText('PDF in Spanish');
  }
});

test('old company slug redirects to AISA', async ({ page }) => {
  await page.goto('/experiencia/sailo/');
  await expect(page).toHaveURL(/\/experiencia\/aisa\/$/);
});

test('dates use the abbreviated, capitalized format', async ({ page }) => {
  await page.goto('/experiencia/');
  await expect(page.locator('.timeline').getByText('Abr. 2025 – Actualidad').first()).toBeVisible();
  await page.goto('/en/experience/');
  await expect(page.locator('.timeline').getByText('Apr 2025 – Present').first()).toBeVisible();
});

test('no stat grid shows an empty cell or a bare count of 1', async ({ page }) => {
  for (const route of ['/', '/experiencia/', '/experiencia/aisa/', '/experiencia/freelance/', '/experiencia/ies/', '/proyectos/laia/', '/tecnologias/frameworks/angular/']) {
    await page.goto(route);
    const grids = await page.locator('dl.stats').evaluateAll((dls) =>
      dls.map((dl) => ({ n: dl.children.length, values: [...dl.querySelectorAll('dd')].map((d) => d.textContent?.trim()) })),
    );
    for (const g of grids) {
      // 4 only for the career totals (2 × 2).
      expect([3, 4, 6]).toContain(g.n);
      expect(g.values).not.toContain('1');
    }
  }
});

test('footer: identity, two link columns, one CV button, no signature', async ({ page }) => {
  await page.goto('/contacto/');
  const footer = page.locator('footer');
  await expect(footer.locator('svg path[data-stroke], [data-signature]')).toHaveCount(0);
  await expect(footer.locator('h2')).toHaveText(['Secciones', 'En otros sitios']);
  await expect(footer.locator('a[href^="/cv/"]')).toHaveCount(HAS_CV ? 1 : 0);
  await expect(footer.locator('[data-address]')).toContainText('@');
});

test('every screenshot has a descriptive alt text in both languages', async ({ page }) => {
  for (const route of ['/proyectos/laia/', '/en/projects/terraz/', '/proyectos/ams/']) {
    await page.goto(route);
    const alts = await page.locator('main img').evaluateAll((imgs) =>
      (imgs as HTMLImageElement[]).filter((i) => !i.closest('.project-card')).map((i) => i.alt),
    );
    expect(alts.length, route).toBeGreaterThan(0);
    for (const alt of alts) {
      expect(alt.length, route).toBeGreaterThan(15);
      expect(alt.length, route).toBeLessThan(125);
      expect(alt, route).not.toMatch(/captura \d|screenshot \d|imagen de|image of/i);
    }
  }
  await page.goto('/proyectos/laia/');
  await expect(page.getByRole('button', { name: /^Ampliar captura 1: App de LaIA/ })).toHaveCount(1);
});

test('a reveal or bar hidden at load and shown later still ends visible and final', async ({ browser, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'no-preference' });
  await page.goto('/experiencia/aisa/');
  const metric = page.locator('.metric[data-reveal="deep"]').first();
  // Hide the metric's list as a filter would, scroll past where it was, then show it again.
  await metric.evaluate((el) => (el.parentElement!.hidden = true));
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight / 2, behavior: 'instant' }));
  await metric.evaluate((el) => (el.parentElement!.hidden = false));
  await metric.scrollIntoViewIfNeeded();
  await expect.poll(() => metric.evaluate((el) => getComputedStyle(el).opacity), { timeout: 6000 }).toBe('1');
  await expect.poll(() => metric.evaluate((el) => el.classList.contains('deep')), { timeout: 6000 }).toBe(true);
  await page.close();
});

test('at the end of a short page everything left is revealed', async ({ browser, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  // A short, wide viewport: the last items may never get 12% above the bottom edge.
  const page = await browser.newPage({ viewport: { width: 1366, height: 420 }, reducedMotion: 'no-preference' });
  await page.goto('/ia/');
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect.poll(() => page.evaluate(() => document.querySelectorAll('.reveal:not(.in)').length)).toBe(0);
  await page.close();
});

test('floating back-to-top: shown past 30% of the page, hidden over the footer, returns to the top', async ({ browser, isMobile }) => {
  test.skip(isMobile, 'desktop only');
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
  await page.goto('/experiencia/aisa/');
  const float = page.locator('[data-top-float]');
  await expect(float).not.toHaveClass(/shown/);
  await page.evaluate(() => scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * 0.5, behavior: 'instant' }));
  await expect(float).toHaveClass(/shown/);
  await expect(float).toBeVisible();
  // Over the footer (which has its own button) it steps aside.
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect(float).not.toHaveClass(/shown/);
  await page.evaluate(() => scrollTo({ top: (document.documentElement.scrollHeight - innerHeight) * 0.5, behavior: 'instant' }));
  await expect(float).toHaveClass(/shown/);
  await float.click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(5);
  await expect(page.locator('#main')).toBeFocused();
  await page.close();
});

test('tech cards and tech pages carry the shared-icon hook for the page transition', async ({ page }) => {
  await page.goto('/tecnologias/');
  const card = page.locator('.tech-card [data-vt-icon]').first();
  const href = await card.evaluate((el) => el.closest('.tech-card')!.querySelector('a')!.getAttribute('href'));
  expect(await card.getAttribute('data-vt-icon')).toBe(href);
  await page.goto(href!);
  await expect(page.locator(`.logo[data-vt-icon="${href}"]`)).toHaveCount(1);
  // No icon is named outside a transition: one name per page, only while it runs.
  expect(await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-vt-icon]')].filter((el) => el.style.viewTransitionName).length)).toBe(0);
});

test('tech icon transition: card to tech page and back morphs both ways, no errors, no names left behind', async ({ browser, isMobile }) => {
  test.skip(isMobile, 'desktop');
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'no-preference' });
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' && !isAnalyticsNoise(m.text())) errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  // Records, on every page, the snapshot groups of the incoming transition.
  await page.addInitScript(() => {
    addEventListener('pagereveal', (e) => {
      const v = (e as Event & { viewTransition?: ViewTransition }).viewTransition;
      if (!v) return;
      v.ready
        .then(() => {
          (window as unknown as { __vtPseudos: string[] }).__vtPseudos = document
            .getAnimations()
            .map((a) => (a.effect as KeyframeEffect | null)?.pseudoElement ?? '')
            .filter(Boolean);
        })
        .catch(() => {});
    });
  });
  const pseudos = () => page.evaluate(() => (window as unknown as { __vtPseudos?: string[] }).__vtPseudos ?? []);
  // A morph needs both snapshots of the icon; the page itself is the root
  // snapshot (what the viewport showed), never a named group of all of main.
  const expectMorph = async () => {
    await expect.poll(pseudos, { timeout: 15_000 }).toContain('::view-transition-old(tech-icon)');
    const list = await pseudos();
    expect(list).toContain('::view-transition-new(tech-icon)');
    expect(list.some((p) => p.includes('(page)'))).toBe(false);
  };
  await page.goto('/tecnologias/');
  const supported = await page.evaluate(() => 'onpagereveal' in window);
  test.skip(!supported, 'no cross-document view transitions');
  const link = page.locator('.tech-card:has([data-vt-icon]) a').first();
  const href = (await link.getAttribute('href'))!;
  // From a scrolled position: the card is not on the first screen.
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await page.waitForURL(`**${href}`);
  await expectMorph();
  const namedAfter = () =>
    page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-vt-icon]')].filter((el) => el.style.viewTransitionName).length);
  // Named only while the transition runs, and never more than once per page.
  // Headless Chromium can hold the first evaluate for seconds while the
  // incoming transition renders: a generous poll, not a fixed wait.
  await expect.poll(namedAfter, { timeout: 15_000 }).toBe(0);
  await page.goBack();
  await page.waitForURL('**/tecnologias/');
  await expectMorph();
  await expect.poll(namedAfter, { timeout: 15_000 }).toBe(0);
  expect(errors).toEqual([]);
  await page.close();
});
