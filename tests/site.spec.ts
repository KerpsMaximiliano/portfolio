/**
 * Whole-site checks against the build output (OUT_DIR, default dist):
 * every page loads without console errors (CSP violations show up there),
 * every inline script is allowed by the CSP, and every redirect is sound.
 */
import { test, expect } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';

const OUT = resolve(process.env.OUT_DIR || 'dist');

const pages = readdirSync(OUT, { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.html'))
  .map((f) => f.split(sep).join('/'));

/** URL path of every built page; the 404 pages are visited through a missing URL. */
const ROUTES = pages
  .map((f) => (f === '404.html' ? '/no-existe/' : f === 'en/404.html' ? '/en/does-not-exist/' : `/${f.replace(/index\.html$/, '')}`))
  .sort();

/** Same rule as scripts/security-headers.mjs. */
const INLINE = /<script(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g;

test('every inline script of every page is allowed by the CSP', () => {
  const headers = readFileSync(join(OUT, '_headers'), 'utf8');
  const csp = /Content-Security-Policy: (.*)/.exec(headers)?.[1] ?? '';
  const missing = new Set<string>();
  for (const file of pages) {
    for (const [, body] of readFileSync(join(OUT, file), 'utf8').matchAll(INLINE)) {
      if (!body!.trim()) continue;
      const hash = `'sha256-${createHash('sha256').update(body!, 'utf8').digest('base64')}'`;
      if (!csp.includes(hash)) missing.add(`${file}: ${hash}`);
    }
  }
  expect([...missing]).toEqual([]);
});

test('public/_redirects: every target exists in the build and no source is also a target', () => {
  const rules = readFileSync('public/_redirects', 'utf8')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))
    .map((l) => l.split(/\s+/) as [string, string, string?]);
  expect(rules.length).toBeGreaterThan(0);

  const exists = (path: string) => {
    const p = decodeURIComponent(path.split('#')[0]!.split('?')[0]!);
    return p.endsWith('/') ? existsSync(join(OUT, p, 'index.html')) : existsSync(join(OUT, p));
  };
  const targets = new Set(rules.map(([, to]) => to));
  const problems: string[] = [];
  for (const [from, to] of rules) {
    if (!exists(to)) problems.push(`target missing: ${from} -> ${to}`);
    if (targets.has(from)) problems.push(`chained redirect: ${from} is also a target`);
    if (exists(from)) problems.push(`source still exists, the redirect hides a page: ${from}`);
  }
  expect(problems).toEqual([]);
});

test.describe('every page', () => {
  // One browser pass is enough: the console is the same at every viewport.
  test.skip(({ isMobile }) => isMobile, 'desktop only');

  // Chunks of routes per test keep the report short and the run parallel.
  const CHUNK = 20;
  for (let i = 0; i < ROUTES.length; i += CHUNK) {
    const chunk = ROUTES.slice(i, i + CHUNK);
    test(`loads without console errors or CSP violations: ${chunk[0]} … (${chunk.length})`, async ({ page }) => {
      const errors: string[] = [];
      let route = '';
      page.on('console', (m) => {
        if (m.type() !== 'error') return;
        // The 404 pages answer 404 on purpose; the browser logs that.
        const expected404 = /no-existe|does-not-exist/.test(route) && /status of 404/.test(m.text());
        if (!expected404) errors.push(`${route}: ${m.text()}`);
      });
      page.on('pageerror', (e) => errors.push(`${route}: ${e.message}`));
      for (route of chunk) {
        await page.goto(route, { waitUntil: 'load' });
      }
      expect(errors).toEqual([]);
    });
  }
});

test('home: availability, headline and recruiter-facing structured data', async ({ page }) => {
  for (const [route, availability, title] of [
    ['/', 'Disponible para roles de Tech Lead / Arquitecto', 'Tech Lead · Arquitecto de Software'],
    ['/en/', 'Open to Tech Lead / Architect roles', 'Tech Lead · Software Architect'],
  ] as const) {
    await page.goto(route);
    await expect(page.locator('#hero .eyebrow')).toContainText(availability);
    await expect(page.locator('#hero-title')).toContainText(title);
    // The stack teaser lists technologies without usage counters.
    await expect(page.locator('#tech .tech-row').first()).toBeVisible();
    await expect(page.locator('#tech .tech-uses')).toHaveCount(0);
    // An entry-level program stays on the education page only.
    await expect(page.locator('#more .edu-list')).not.toContainText('Jr.');
    // One linked graph: the WebSite, and the ProfilePage whose main entity is the Person.
    const ld = JSON.parse((await page.locator('head script[type="application/ld+json"]').textContent()) ?? '{}');
    const nodes = ld['@graph'] as Array<Record<string, any>>;
    expect(nodes.find((n) => n['@type'] === 'WebSite')?.['@id']).toBe('https://maximilianokerps.com/#website');
    const profilePage = nodes.find((n) => n['@type'] === 'ProfilePage')!;
    expect(profilePage.dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const person = profilePage.mainEntity;
    expect(person['@id']).toBe('https://maximilianokerps.com/#person');
    expect(person.sameAs).toContain('https://www.linkedin.com/in/maximilianokerps/');
    expect(person.jobTitle).toContain('Tech Lead');
    expect(person.knowsLanguage.map((l: { alternateName: string }) => l.alternateName)).toEqual(['es', 'en']);
    expect(person.alumniOf.length).toBeGreaterThan(0);
    expect(person.knowsAbout).toContain('Angular');
  }
});
