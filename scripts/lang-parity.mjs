/**
 * Language-switch stability check: opens each main page in Spanish and in
 * English and compares the boxes of the blocks a visitor sees move when
 * switching (header controls, hero title, lede, calls to action, the first
 * cards of the second section). The nav labels are translated, so they are
 * not compared. Prints the largest position/size difference per
 * page and viewport, and the overall maximum.
 *
 *   node scripts/lang-parity.mjs http://localhost:4330 [--json out.json]
 *
 * Needs a running preview (scripts/serve.mjs) of the build to measure.
 */
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:4321';
const jsonOut = process.argv.includes('--json') ? process.argv[process.argv.indexOf('--json') + 1] : undefined;

const PAIRS = [
  ['/', '/en/'],
  ['/experiencia/', '/en/experience/'],
  ['/experiencia/aisa/', '/en/experience/aisa/'],
  ['/proyectos/', '/en/projects/'],
  ['/proyectos/muvin/', '/en/projects/muvin/'],
  ['/tecnologias/', '/en/technologies/'],
  ['/tecnologias/frameworks/', '/en/technologies/frameworks/'],
  ['/ia/', '/en/ai/'],
  ['/formacion/', '/en/education/'],
  ['/contacto/', '/en/contact/'],
];

const VIEWPORTS = [
  { name: '1920x1080', width: 1920, height: 1080 },
  { name: '375x812', width: 375, height: 812, isMobile: true },
];

/**
 * Blocks compared by index between the two languages. Header controls must
 * not move or resize at all (x, y, w, h); content blocks are left-aligned,
 * so a shorter line is no jump: only their position and height count (y, h).
 */
const HEADER = ['.site-header', '.site-header .actions > *'];
const CONTENT = [
  'main h1',
  '.hero .summary, .ph-lede',
  '.hero .ctas, .page-hero .ph-main > :last-child',
  '.hero .now',
  '.page-hero .ph-aside',
  'main > section:nth-of-type(2) h2',
  'main > section:nth-of-type(2) .card',
];
const SELECTORS = [...HEADER, ...CONTENT];
const propsOf = (sel) => (HEADER.includes(sel) ? ['x', 'y', 'w', 'h'] : ['y', 'h']);

const measure = (page) =>
  page.evaluate((selectors) => {
    const out = {};
    for (const sel of selectors) {
      out[sel] = [...document.querySelectorAll(sel)].slice(0, 12).map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height };
      });
    }
    return out;
  }, SELECTORS);

const browser = await chromium.launch();
const report = [];
let overall = { delta: 0 };
for (const vp of VIEWPORTS) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, reducedMotion: 'reduce' });
  const page = await context.newPage();
  for (const [es, en] of PAIRS) {
    const boxes = {};
    for (const [lang, path] of [['es', es], ['en', en]]) {
      await page.goto(base + path);
      await page.evaluate(() => document.fonts.ready);
      boxes[lang] = await measure(page);
    }
    let worst = { delta: 0, sel: '', i: -1, prop: '' };
    for (const sel of SELECTORS) {
      const a = boxes.es[sel];
      const b = boxes.en[sel];
      for (let i = 0; i < Math.min(a.length, b.length); i++) {
        for (const prop of propsOf(sel)) {
          const d = Math.abs(a[i][prop] - b[i][prop]);
          if (d > worst.delta) worst = { delta: d, sel, i, prop, es: a[i][prop], en: b[i][prop] };
        }
      }
    }
    worst.delta = Math.round(worst.delta);
    report.push({ viewport: vp.name, page: es, ...worst });
    if (worst.delta > overall.delta) overall = { ...worst, viewport: vp.name, page: es };
    console.log(`${vp.name.padEnd(10)} ${es.padEnd(28)} max Δ ${String(worst.delta).padStart(4)} px  ${worst.sel} [${worst.i}].${worst.prop} (es ${Math.round(worst.es ?? 0)} / en ${Math.round(worst.en ?? 0)})`);
  }
  await context.close();
}
await browser.close();
console.log(`OVERALL max Δ ${overall.delta} px on ${overall.page} at ${overall.viewport}: ${overall.sel} [${overall.i}].${overall.prop}`);
if (jsonOut) writeFileSync(jsonOut, JSON.stringify({ overall, report }, null, 2));
