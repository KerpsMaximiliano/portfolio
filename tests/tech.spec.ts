import { test, expect } from '@playwright/test';

test('tiers: tier A first and emphasized, tier C never listed', async ({ page }) => {
  await page.goto('/tecnologias/frameworks/');
  const names = await page.locator('#items .tc-name').allTextContents();
  expect(names.slice(0, 2).sort()).toEqual(['Angular', 'NestJS']);
  // Legacy work is shown honestly (tier B), tier C never.
  expect(names).toEqual(expect.arrayContaining(['Yii2', 'Drupal']));
  expect(names).not.toContain('Spring');
  await expect(page.locator('#items .tech-card.is-core')).toHaveCount(2);

  await page.goto('/tecnologias/');
  await expect(page.locator('.tc-name', { hasText: /^(jQuery|Lodash|Jira)$/ })).toHaveCount(0);
});

test('project page: full stack by category in its own full-width section, tier C expanded below without links', async ({ page }) => {
  await page.goto('/proyectos/muvin/');
  const stack = page.locator('section#stack');
  // Its own section after goal, role and contributions (no longer a side column).
  await expect(page.locator('#details #stack')).toHaveCount(0);
  await expect(page.locator('#details + #stack')).toHaveCount(1);
  await expect(stack.getByRole('heading', { level: 2, name: 'Tecnologías' })).toBeVisible();
  await expect(stack.locator('.group h3', { hasText: 'Frameworks' })).toHaveCount(1);
  const others = stack.locator('.other-tools');
  await expect(others).toHaveCount(1);
  await expect(page.locator('details.other-tools')).toHaveCount(0);
  await expect(others.getByRole('heading', { name: 'Otras herramientas' })).toBeVisible();
  await expect(others.locator('li', { hasText: 'class-validator' })).toBeVisible();
  await expect(others.locator('a')).toHaveCount(0);
  // Linked chips: listed tiers only (Yii2 is tier B now), with versions.
  await expect(stack.locator('.group a.chip', { hasText: 'Yii2' })).toHaveCount(1);
  await expect(stack.locator('.group a.chip', { hasText: /^\s*Angular 22\s*$/ })).toHaveCount(1);
  await expect(stack.locator('.group a.chip', { hasText: 'class-validator' })).toHaveCount(0);
  // The home hero card has no separate "full stack" link any more.
  await page.goto('/');
  await expect(page.locator('#hero a[href$="#stack"]')).toHaveCount(0);
});

test('promoted legacy entries have pages again: Yii2, PHP, Drupal, Power BI', async ({ page }) => {
  for (const [route, org] of [
    ['/tecnologias/frameworks/yii2/', 'AISA'],
    ['/tecnologias/frameworks/drupal/', 'i2T'],
    ['/tecnologias/lenguajes/php/', 'AISA'],
    ['/en/technologies/tools/powerbi/', 'i2T'],
  ]) {
    const res = await page.goto(route!);
    expect(res!.status(), route).toBe(200);
    // The organization: its own card, or the project card that already names it.
    await expect(page.locator('#used').getByText(org!, { exact: false }).first()).toBeVisible();
  }
  await expect(page.locator('body')).not.toContainText(/Desde \d{4}|Since \d{4}|Primer uso|First used/);
});

test('contribution lists: at most 5 brief items with neutral markers', async ({ page }) => {
  for (const route of ['/experiencia/aisa/', '/proyectos/muvin/', '/en/experience/kanddys/', '/proyectos/travelier/']) {
    await page.goto(route);
    const lists = page.locator('ul.aportes');
    await expect(lists).toHaveCount(1);
    const items = await lists.locator('> li').allTextContents();
    expect(items.length, route).toBeLessThanOrEqual(5);
    for (const t of items) expect(t.trim().length, t).toBeLessThanOrEqual(110);
    const [marker, accent] = await lists.locator('> li').first().evaluate((li) => {
      const probe = document.createElement('span');
      probe.style.color = 'var(--accent)';
      li.append(probe);
      const colors = [getComputedStyle(li, '::marker').color, getComputedStyle(probe).color];
      probe.remove();
      return colors;
    });
    expect(marker).not.toBe(accent);
  }
});

test('tech detail: breadcrumb Tecnologías › category › tech and a link to its category', async ({ page }) => {
  await page.goto('/tecnologias/frameworks/angular/');
  const crumbs = page.getByRole('navigation', { name: 'Ruta de navegación' });
  await expect(crumbs.getByRole('link')).toHaveText(['Tecnologías', 'Frameworks']);
  await expect(crumbs.locator('[aria-current="page"]')).toHaveText('Angular');
  // Every other framework is already shown as a chip: no "Ver frameworks" button; the breadcrumb links the category.
  await expect(page.getByRole('link', { name: 'Ver frameworks' })).toHaveCount(0);
  await crumbs.getByRole('link', { name: 'Frameworks' }).click();
  await expect(page).toHaveURL(/\/tecnologias\/frameworks\/$/);
  await expect(page.locator('h1')).toHaveText('Frameworks');
  await expect(page.locator('#items article')).not.toHaveCount(0);
});

test('category page in English, with hreflang to the Spanish one', async ({ page }) => {
  await page.goto('/en/technologies/libraries/');
  await expect(page.locator('h1')).toHaveText('Libraries');
  await expect(page.locator('link[hreflang="es-AR"]')).toHaveAttribute('href', /\/tecnologias\/librerias\/$/);
  await expect(page.getByRole('heading', { name: 'Prisma' })).toBeVisible();
});

test('technologies page: one section per category, no redundant "Ver" links, evidence instead of years', async ({ page }) => {
  await page.goto('/tecnologias/');
  const sections = page.locator('main > section.category');
  expect(await sections.count()).toBeGreaterThanOrEqual(10);
  // Every entry is already listed in place: no "Ver <categoría>" button adds anything.
  await expect(sections.getByRole('link', { name: /^Ver / })).toHaveCount(0);
  const metas = await page.locator('.tc-meta').allTextContents();
  for (const m of metas) {
    expect(m).not.toMatch(/(^|\D)1 (proyecto|empresa)/);
    expect(m).not.toMatch(/Desde|\b(19|20)\d{2}\b/);
  }
});

test('technologies rail marks the category in view', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the rail is desktop only');
  await page.goto('/tecnologias/');
  const rail = page.getByRole('navigation', { name: 'Categorías de tecnologías' });
  await page.evaluate(() => document.getElementById('cat-pruebas')!.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await expect(rail.getByRole('link', { name: 'Pruebas' })).toHaveAttribute('aria-current', 'location');
  await expect(rail.locator('[aria-current]')).toHaveCount(1);
});

test('home stack columns link to their category pages only when it shows more', async ({ page }) => {
  await page.goto('/');
  const tech = page.locator('#tech');
  for (const [name, href] of [
    ['Ver lenguajes', '/tecnologias/lenguajes/'],
    ['Ver DevOps y cloud', '/tecnologias/devops-y-cloud/'],
  ]) {
    await expect(tech.getByRole('link', { name: name! })).toHaveAttribute('href', href!);
  }
  // Columns that already list every entry of their category: no link.
  for (const name of ['Ver frameworks', 'Ver bases de datos']) await expect(tech.getByRole('link', { name })).toHaveCount(0);
});

test('tech detail lists related certificates, opening in a new tab, and hides the section when there are none', async ({ page }) => {
  await page.goto('/tecnologias/frameworks/angular/');
  const section = page.locator('#certificates');
  await expect(section.getByRole('heading', { name: 'Certificados' })).toBeVisible();
  const items = section.locator('li.cert');
  expect(await items.count()).toBeGreaterThanOrEqual(10);
  await expect(items.filter({ hasText: 'Angular Router' })).toHaveCount(1);
  // Precision: only courses that name the technology.
  for (const name of await section.locator('.c-name').allTextContents()) expect(name).toMatch(/angular/i);
  const link = section.getByRole('link', { name: /Ver credencial/ }).first();
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', /noopener/);

  // "Tailwind CSS" courses belong to Tailwind, not to CSS.
  await page.goto('/tecnologias/lenguajes/css/');
  await expect(page.locator('#certificates .c-name', { hasText: 'Tailwind' })).toHaveCount(0);

  await page.goto('/tecnologias/frameworks/nestjs/');
  await expect(page.locator('#certificates')).toHaveCount(0);
});

test('studied entries: own last section, same cards as the rest, each with its own page (no evidence block)', async ({ page }) => {
  await page.goto('/tecnologias/');
  const studied = page.locator('section#studied');
  await expect(studied.getByRole('heading', { level: 2, name: 'Estudiadas y en proyectos personales' })).toBeVisible();
  for (const name of ['Java', 'Spring', 'Symfony']) await expect(studied.getByRole('heading', { level: 3, name })).toHaveCount(1);
  await expect(studied.locator('.tech-card .tc-study').first()).toHaveText('Estudiada');
  // Java's page: hero, its certificates and the category; no "where" block.
  await studied.getByRole('link', { name: 'Java', exact: true }).click();
  await expect(page).toHaveURL(/\/tecnologias\/lenguajes\/java\/$/);
  await expect(page.locator('#used')).toHaveCount(0);
  await expect(page.locator('#certificates').getByRole('link', { name: /Java SE 8/ })).toHaveAttribute('target', '_blank');
  // Spring has no certificates: no empty block either.
  await page.goto('/tecnologias/frameworks/spring/');
  await expect(page.locator('#used, #certificates')).toHaveCount(0);
  // Not professional: not on the project or company page that used to list them, nor on home.
  for (const route of ['/proyectos/ams/', '/experiencia/i2t/', '/experiencia/ies/', '/']) {
    await page.goto(route);
    await expect(page.locator('main').getByText(/^(Java|Spring)$/)).toHaveCount(0);
  }
});
test('where it was used: projects alone, one column per project, when they already cover every organization', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/tecnologias/frameworks/nestjs/');
  const used = page.locator('#used');
  await expect(used.locator('.companies')).toHaveCount(0);
  const tops = await used.locator('.project-grid > li').evaluateAll((lis) => lis.map((li) => Math.round(li.getBoundingClientRect().top)));
  expect(tops.length).toBe(2);
  expect(new Set(tops).size).toBe(1);
  const widths = await used.locator('.project-grid > li').evaluateAll((lis) => lis.map((li) => li.getBoundingClientRect().width));
  const grid = await used.locator('.project-grid').evaluate((g) => g.getBoundingClientRect().width);
  expect(widths[0]! * 2).toBeGreaterThan(grid * 0.9);

  // No public project (Claude Code): the organization, a note, no "Projects" block.
  await page.goto('/tecnologias/ia/claude-code/');
  await expect(page.locator('#used .companies > li')).toHaveCount(1);
  await expect(page.locator('#projects')).toHaveCount(0);
  await expect(page.locator('#used .note')).toContainText('sin un proyecto público');
});

test('every AI tool on the AI page links to its own page', async ({ page }) => {
  await page.goto('/ia/');
  const links = page.locator('#tools .tool a.tool-name');
  await expect(links).toHaveCount(3);
  for (const href of await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')!))) {
    const res = await page.request.get(href);
    expect(res.status(), href).toBe(200);
  }
});

test('MUVIN results use the shared impact chart: four metrics in two columns on desktop', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop layout');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/proyectos/muvin/');
  const metrics = page.locator('#results .metric');
  await expect(metrics).toHaveCount(4);
  const lefts = await metrics.evaluateAll((els) => new Set(els.map((el) => Math.round(el.getBoundingClientRect().left))).size);
  expect(lefts).toBe(2);
});
