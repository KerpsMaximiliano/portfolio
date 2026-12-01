/**
 * Visual audit of every built page (opt-in: VISUAL_AUDIT=1, desktop project
 * only; it is slow). For each route, at four viewports and in light and dark:
 *
 * - horizontal page overflow (document wider than the viewport),
 * - elements whose content overflows their own box (text or children spilling
 *   out of a card), and visible elements that stick out of the viewport,
 * - interactive elements that overlap each other,
 * - text contrast below WCAG AA (axe color-contrast).
 *
 * Key routes also get a full-page screenshot in VISUAL_AUDIT_DIR (or
 * test-results/visual-audit). Findings are written as JSON next to them, one
 * file per route, and the test fails when a route has any finding.
 *
 *   VISUAL_AUDIT=1 npx playwright test visual-audit --project=desktop
 *   VISUAL_AUDIT_ROUTES=/,/proyectos/muvin/ ...   (subset)
 */
import { test, expect } from './fixtures';
import type { Browser } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';

const OUT = resolve(process.env.OUT_DIR || 'dist');
const SHOTS = resolve(process.env.VISUAL_AUDIT_DIR || 'test-results/visual-audit');

const VIEWPORTS = [
  { name: '1920x1080', width: 1920, height: 1080, mobile: false },
  { name: '1366x768', width: 1366, height: 768, mobile: false },
  { name: '768x1024', width: 768, height: 1024, mobile: false },
  { name: '375x812', width: 375, height: 812, mobile: true },
] as const;
const THEMES = ['light', 'dark'] as const;

const KEY_ROUTES = new Set([
  '/',
  '/experiencia/',
  '/proyectos/',
  '/proyectos/muvin/',
  '/tecnologias/',
  '/tecnologias/frameworks/',
  '/tecnologias/frameworks/angular/',
  '/ia/',
  '/formacion/',
  '/experiencia/aisa/',
  '/no-existe/',
  '/en/',
  '/en/projects/muvin/',
]);

/** Every built HTML page as a URL path; the 404 pages are visited through a missing URL. */
const allRoutes = (): string[] => {
  const pages = readdirSync(OUT, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.html'))
    .map((f) => f.split(sep).join('/'));
  const routes = pages.map((f) => {
    if (f === '404.html') return '/no-existe/';
    if (f === 'en/404.html') return '/en/does-not-exist/';
    return `/${f.replace(/index\.html$/, '')}`;
  });
  return [...new Set(routes)].sort();
};

const only = process.env.VISUAL_AUDIT_ROUTES?.split(',').filter(Boolean);
const ROUTES = process.env.VISUAL_AUDIT ? (only ?? allRoutes()) : [];
const slug = (route: string) => route.replace(/^\/|\/$/g, '').replace(/\//g, '__') || 'home';

interface Finding {
  viewport: string;
  theme: string;
  kind: string;
  target: string;
  detail: string;
}

/** Runs in the page: layout checks that need live geometry. */
const inspect = () => {
  const out: { kind: string; target: string; detail: string }[] = [];
  const doc = document.documentElement;
  const vw = doc.clientWidth;

  const path = (el: Element) => {
    const parts: string[] = [];
    for (let n: Element | null = el; n && n !== document.body && parts.length < 4; n = n.parentElement) {
      const cls = [...n.classList].filter((c) => !c.startsWith('astro-')).slice(0, 2);
      parts.unshift(`${n.tagName.toLowerCase()}${n.id ? `#${n.id}` : ''}${cls.length ? `.${cls.join('.')}` : ''}`);
      if (n.id) break;
    }
    return parts.join(' > ');
  };
  const text = (el: Element) => (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);

  const hidden = (el: Element) => {
    for (let n: Element | null = el; n; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return true;
      if (n.classList.contains('visually-hidden') || n.classList.contains('sr-only')) return true;
      if (n instanceof HTMLDialogElement && !n.open) return true;
      if (n.hasAttribute('hidden')) return true;
    }
    return false;
  };

  /** Visible part of an element after the clipping of its overflow ancestors. */
  const visibleRect = (el: Element) => {
    const r = el.getBoundingClientRect();
    let { left, top, right, bottom } = r;
    for (let n = el.parentElement; n && n !== doc; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.overflowX !== 'visible' || s.overflowY !== 'visible' || s.contain.includes('paint')) {
        const c = n.getBoundingClientRect();
        if (s.overflowX !== 'visible') {
          left = Math.max(left, c.left);
          right = Math.min(right, c.right);
        }
        if (s.overflowY !== 'visible') {
          top = Math.max(top, c.top);
          bottom = Math.min(bottom, c.bottom);
        }
      }
      if (s.position === 'fixed') break;
    }
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  };

  if (doc.scrollWidth > vw + 1) out.push({ kind: 'page-overflow-x', target: 'html', detail: `scrollWidth ${doc.scrollWidth} > ${vw}` });

  const all = [...document.body.querySelectorAll<HTMLElement>('*')].filter((el) => !(el instanceof SVGElement));

  /**
   * How far the element's in-flow content (text and in-flow children) spills
   * out of its padding box. Absolutely positioned children and pseudo-elements
   * (focus rings, stretched links, decorations) are ignored on purpose:
   * scrollWidth would count them.
   */
  const spill = (el: HTMLElement, s: CSSStyleDeclaration) => {
    const r = el.getBoundingClientRect();
    const box = {
      left: r.left + parseFloat(s.borderLeftWidth),
      right: r.right - parseFloat(s.borderRightWidth),
      top: r.top + parseFloat(s.borderTopWidth),
      bottom: r.bottom - parseFloat(s.borderBottomWidth),
    };
    let x = 0;
    let y = 0;
    const measure = (rects: DOMRectList | DOMRect[]) => {
      for (const c of rects) {
        if (c.width === 0 && c.height === 0) continue;
        x = Math.max(x, c.right - box.right, box.left - c.left);
        y = Math.max(y, c.bottom - box.bottom);
      }
    };
    for (const n of el.childNodes) {
      if (n.nodeType === Node.TEXT_NODE && n.textContent?.trim()) {
        const range = document.createRange();
        range.selectNodeContents(n);
        measure(range.getClientRects());
      } else if (n instanceof HTMLElement || n instanceof SVGElement) {
        const cs = getComputedStyle(n);
        if (cs.position === 'absolute' || cs.position === 'fixed' || cs.display === 'none') continue;
        if (n instanceof HTMLElement && n.classList.contains('visually-hidden')) continue;
        // Negative margins are a deliberate bleed (hover backgrounds), not overflow.
        if (parseFloat(cs.marginLeft) < 0 || parseFloat(cs.marginRight) < 0) continue;
        measure([n.getBoundingClientRect()]);
      }
    }
    return { x, y };
  };

  const flagged = new Map<Element, { x: number; y: number }>();
  for (const el of all) {
    if (el.closest('svg, script, style, template, noscript')) continue;
    const s = getComputedStyle(el);
    if (s.display === 'inline' || s.display === 'contents' || el.clientWidth <= 1) continue;
    if (s.overflowX === 'auto' || s.overflowX === 'scroll') continue;
    if (s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none') continue;
    if (el instanceof HTMLImageElement || el instanceof HTMLPictureElement) continue;
    if (hidden(el)) continue;
    const { x, y } = spill(el, s);
    // Vertically, glyphs routinely exceed tight line boxes; it only matters where the box clips them.
    const clipsY = s.overflowY === 'hidden' || s.overflowY === 'clip';
    if (x > 1 || (clipsY && y > 2)) flagged.set(el, { x, y: clipsY ? y : 0 });
  }
  // Report the innermost element only: an overflowing child also grows its ancestors' scrollWidth.
  const keys = [...flagged.keys()];
  for (const [el, d] of flagged) {
    if (keys.some((o) => o !== el && el.contains(o))) continue;
    out.push({
      kind: 'content-overflow',
      target: path(el),
      detail: `spills ${Math.round(d.x)}px x / ${Math.round(d.y)}px y out of ${el.clientWidth}x${el.clientHeight} "${text(el)}"`,
    });
  }

  // Visible boxes sticking out of the viewport (not inside a scroller, not clipped).
  for (const el of all) {
    if (el.closest('svg, script, style, template, noscript, .skip-link')) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || r.right <= vw + 1) continue;
    const v = visibleRect(el);
    if (v.right <= vw + 1 || v.width <= 0 || v.height <= 0) continue;
    if (hidden(el)) continue;
    if (el.parentElement && el.parentElement.getBoundingClientRect().right > vw + 1 && !flagged.has(el.parentElement)) {
      const pv = visibleRect(el.parentElement);
      if (pv.right > vw + 1) continue; // report the outermost offender only
    }
    out.push({ kind: 'out-of-viewport', target: path(el), detail: `right ${Math.round(v.right)} > ${vw} "${text(el)}"` });
  }

  // Overlapping interactive elements.
  const interactive = [
    ...document.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, [role="combobox"], [tabindex="0"]'),
  ]
    .filter((el) => !el.closest('.skip-link') && !hidden(el))
    .map((el) => ({ el, r: visibleRect(el) }))
    .filter(({ r }) => r.width > 1 && r.height > 1);
  for (let i = 0; i < interactive.length; i++) {
    for (let j = i + 1; j < interactive.length; j++) {
      const a = interactive[i]!;
      const b = interactive[j]!;
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (w > 2 && h > 2) {
        out.push({
          kind: 'interactive-overlap',
          target: `${path(a.el)}  ×  ${path(b.el)}`,
          detail: `${Math.round(w)}x${Math.round(h)} px "${text(a.el)}" / "${text(b.el)}"`,
        });
      }
    }
  }
  return out;
};

const auditRoute = async (browser: Browser, baseURL: string, route: string) => {
  const findings: Finding[] = [];
  for (const vp of VIEWPORTS) {
    for (const theme of THEMES) {
      const context = await browser.newContext({
        baseURL,
        viewport: { width: vp.width, height: vp.height },
        isMobile: vp.mobile,
        hasTouch: vp.mobile,
        colorScheme: theme,
        // Scroll-driven reveal animations would leave below-the-fold content transparent.
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(route, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      const add = (kind: string, target: string, detail: string) => findings.push({ viewport: vp.name, theme, kind, target, detail });

      for (const f of await page.evaluate(inspect)) add(f.kind, f.target, f.detail);
      // The 404 pages answer 404 on purpose and the browser logs it.
      const notFound = /no-existe|does-not-exist/.test(route);
      for (const e of errors) if (!(notFound && /status of 404/.test(e))) add('console-error', route, e.slice(0, 200));

      const axe = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
      for (const v of axe.violations) {
        for (const n of v.nodes) add('contrast', n.target.join(' '), (n.any[0]?.message ?? '').slice(0, 160));
      }

      if (KEY_ROUTES.has(route)) {
        // Lazy images below the fold would be blank in a full-page capture.
        await page.evaluate(async () => {
          const imgs = [...document.images];
          for (const img of imgs) img.loading = 'eager';
          await Promise.all(imgs.map((img) => img.decode().catch(() => {})));
        });
        const dir = join(SHOTS, vp.name, theme);
        mkdirSync(dir, { recursive: true });
        await page.screenshot({ path: join(dir, `${slug(route)}.png`), fullPage: true });
      }
      await context.close();
    }
  }
  return findings;
};

test.describe('visual audit', () => {
  test.skip(!process.env.VISUAL_AUDIT, 'opt-in: set VISUAL_AUDIT=1');

  for (const route of ROUTES) {
    test(`audit ${route}`, async ({ browser, baseURL }, info) => {
      test.skip(info.project.name !== 'desktop', 'the audit sets its own viewports');
      test.setTimeout(240_000);
      const findings = await auditRoute(browser, baseURL!, route);
      const dir = join(SHOTS, 'findings');
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, `${slug(route)}.json`), JSON.stringify({ route, findings }, null, 2));
      expect(findings.map((f) => `[${f.viewport} ${f.theme}] ${f.kind}: ${f.target} — ${f.detail}`)).toEqual([]);
    });
  }
});
