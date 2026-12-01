/**
 * Search and sharing checks on the build output (OUT_DIR, default dist), file
 * based (no browser): canonical domain, meta lengths, link-preview images,
 * structured data, sitemap, icons and manifest. Runs once (desktop project).
 */
import { test, expect } from './fixtures';
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';

const OUT = resolve(process.env.OUT_DIR || 'dist');
const ORIGIN = 'https://maximilianokerps.com';
/** Layout drops this suffix from titles over TITLE_MAX characters. */
const SUFFIX = ' | Maximiliano Kerps';
const TITLE_MAX = 60;

if (!existsSync(join(OUT, 'index.html'))) {
  throw new Error(`No build in ${OUT}: run \`npm run build\` (or set OUT_DIR) before these tests.`);
}

const decode = (s: string) =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** Indexable pages: every built page but the two 404s. */
const pages = readdirSync(OUT, { recursive: true, encoding: 'utf8' })
  .map((f) => f.split(sep).join('/'))
  .filter((f) => f.endsWith('index.html'))
  .map((file) => {
    const html = readFileSync(join(OUT, file), 'utf8');
    const meta = (attr: string, name: string) => {
      const m = new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`).exec(html);
      return m ? decode(m[1]!) : undefined;
    };
    return {
      path: `/${file.replace(/index\.html$/, '')}`,
      html,
      title: decode(/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? ''),
      description: meta('name', 'description') ?? '',
      canonical: /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1],
      ogImage: meta('property', 'og:image'),
      ogAlt: meta('property', 'og:image:alt'),
      noindex: /<meta name="robots" content="[^"]*noindex/.test(html),
      ld: [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]!)),
    };
  });

test.beforeEach(({}, info) => {
  test.skip(info.project.name !== 'desktop', 'file checks run once');
});

test('every page: canonical on the final domain, a title and a description that fit search results', () => {
  const problems: string[] = [];
  for (const p of pages) {
    if (p.canonical !== `${ORIGIN}${p.path}`) problems.push(`${p.path}: canonical ${p.canonical}`);
    if (p.description.length < 50 || p.description.length > 160) problems.push(`${p.path}: description ${p.description.length} chars`);
    // Over TITLE_MAX the name suffix goes; a title without it may run to 80 (home: name and role).
    if (p.title.length > TITLE_MAX && p.title.endsWith(SUFFIX)) problems.push(`${p.path}: title ${p.title.length} chars keeps the suffix`);
    if (p.title.length > 80) problems.push(`${p.path}: title ${p.title.length} chars`);
  }
  expect(problems).toEqual([]);
  expect(pages.length).toBeGreaterThan(200);
});

test('every page: its link-preview image exists, 1200×630 PNG under 100 KB, with a text alternative', () => {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const p of pages) {
    if (!p.ogImage?.startsWith(`${ORIGIN}/og/`) || !p.ogAlt) {
      problems.push(`${p.path}: og:image ${p.ogImage} / alt ${p.ogAlt}`);
      continue;
    }
    const file = join(OUT, new URL(p.ogImage).pathname);
    if (seen.has(file)) continue;
    seen.add(file);
    if (!existsSync(file)) {
      problems.push(`${p.path}: missing ${file}`);
      continue;
    }
    const png = readFileSync(file);
    // PNG IHDR: width and height, big-endian, at bytes 16 and 20.
    const [w, h] = [png.readUInt32BE(16), png.readUInt32BE(20)];
    if (w !== 1200 || h !== 630) problems.push(`${file}: ${w}×${h}`);
    if (statSync(file).size > 100 * 1024) problems.push(`${file}: ${statSync(file).size} bytes`);
  }
  expect(problems).toEqual([]);
  // Experience pages have their own card, not the section's.
  expect(pages.find((p) => p.path === '/experiencia/aisa/')?.ogImage).toBe(`${ORIGIN}/og/experiencia-aisa.png`);
});

test('structured data: one Person on the home pages, breadcrumbs that mirror the trail, projects as creative works', () => {
  const problems: string[] = [];
  for (const p of pages) {
    const types = p.ld.flatMap((d) => (d['@graph'] ?? [d]).map((n: { '@type': string }) => n['@type']));
    const isHome = p.path === '/' || p.path === '/en/';
    if (isHome) {
      if (!types.includes('ProfilePage') || !types.includes('WebSite')) problems.push(`${p.path}: ${types}`);
      continue;
    }
    const trail = p.ld.find((d) => d['@type'] === 'BreadcrumbList');
    if (!trail) {
      problems.push(`${p.path}: no BreadcrumbList`);
      continue;
    }
    const items = trail.itemListElement as Array<{ position: number; item: string }>;
    if (items[0]?.item !== `${ORIGIN}${p.path.startsWith('/en/') ? '/en/' : '/'}`) problems.push(`${p.path}: trail starts at ${items[0]?.item}`);
    if (items.at(-1)?.item !== p.canonical) problems.push(`${p.path}: trail ends at ${items.at(-1)?.item}`);
    if (items.some((it, i) => it.position !== i + 1)) problems.push(`${p.path}: trail positions`);
    if (/^\/(en\/projects|proyectos)\/[^/]+\/$/.test(p.path)) {
      const work = p.ld.find((d) => d['@type'] === 'CreativeWork');
      if (work?.author?.['@id'] !== `${ORIGIN}/#person` || work?.url !== p.canonical) problems.push(`${p.path}: CreativeWork`);
    }
  }
  expect(problems).toEqual([]);
});

test('sitemap: every page once, on the final domain, with lastmod; robots.txt points to it', () => {
  const index = readFileSync(join(OUT, 'sitemap-index.xml'), 'utf8');
  const maps = [...index.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]!);
  const locs = maps.flatMap((m) => {
    const xml = readFileSync(join(OUT, new URL(m).pathname), 'utf8');
    expect(xml.match(/<lastmod>/g)?.length).toBe(xml.match(/<url>/g)?.length);
    return [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((x) => x[1]!);
  });
  expect(new Set(locs).size).toBe(locs.length);
  expect(locs.filter((l) => !l.startsWith(`${ORIGIN}/`))).toEqual([]);
  expect(locs.sort()).toEqual(
    pages
      .filter((p) => !p.noindex)
      .map((p) => `${ORIGIN}${p.path}`)
      .sort(),
  );
  // One date everywhere: the last commit's, the same as the home page's dateModified.
  const lastmods = new Set(
    maps.flatMap((m) => [...readFileSync(join(OUT, new URL(m).pathname), 'utf8').matchAll(/<lastmod>([^<]*)<\/lastmod>/g)].map((x) => x[1]!)),
  );
  expect(lastmods.size).toBe(1);
  const lastmod = [...lastmods][0]!;
  expect(lastmod).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  const home = pages.find((p) => p.path === '/')!;
  const profile = home.ld[0]['@graph'].find((n: { '@type': string }) => n['@type'] === 'ProfilePage');
  expect(profile.dateModified).toBe(new Date(lastmod).toISOString().slice(0, 10));
  expect(readFileSync(join(OUT, 'robots.txt'), 'utf8')).toContain(`Sitemap: ${ORIGIN}/sitemap-index.xml`);
});

test('icons and web app manifest exist and are linked', () => {
  const manifest = JSON.parse(readFileSync(join(OUT, 'site.webmanifest'), 'utf8'));
  for (const icon of manifest.icons as Array<{ src: string }>) expect(existsSync(join(OUT, icon.src))).toBe(true);
  expect(manifest.icons.some((i: { purpose: string }) => i.purpose === 'maskable')).toBe(true);
  for (const f of ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png']) expect(existsSync(join(OUT, f))).toBe(true);
  const home = pages.find((p) => p.path === '/')!.html;
  for (const link of ['href="/favicon.ico"', 'rel="apple-touch-icon"', 'rel="manifest"']) expect(home).toContain(link);
});

test('Cloudflare Web Analytics: the CSP allows its beacon, and at most one beacon per page', async () => {
  const { ANALYTICS } = await import('../src/config');
  const headers = readFileSync(join(OUT, '_headers'), 'utf8');
  const html = readFileSync(join(OUT, 'index.html'), 'utf8');
  const own = (html.match(/cloudflareinsights\.com\/beacon/g) ?? []).length;
  if (!ANALYTICS.enabled) {
    expect(headers).not.toContain('cloudflareinsights.com');
    expect(own).toBe(0);
    return;
  }
  expect(headers).toMatch(/script-src[^\n]*https:\/\/static\.cloudflareinsights\.com/);
  expect(headers).toMatch(/connect-src[^\n]*https:\/\/cloudflareinsights\.com/);
  // Pages injects its own beacon at the edge: the page must not add a second.
  expect(own).toBe(ANALYTICS.injectedByPages ? 0 : 1);
});
