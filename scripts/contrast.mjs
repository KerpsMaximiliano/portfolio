/**
 * WCAG 2.x contrast check. Reads the theme tokens straight from
 * src/styles/global.css (light :root block and the [data-theme='dark'] block)
 * and every palette (PALETTES in src/config.ts) on top of them, so the
 * check can never drift from the real values. Every palette × theme must
 * pass, and each palette's two dark blocks (OS dark, explicit dark) must
 * hold the same values.
 *
 *   npm run check:contrast
 */
import { readFile } from 'node:fs/promises';
import { PALETTES } from '../src/config.ts';

const css = await readFile(new URL('../src/styles/global.css', import.meta.url), 'utf8');

const block = (selector) => {
  const start = css.indexOf(selector);
  if (start < 0) throw new Error(`Selector not found: ${selector}`);
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map(([, k, v]) => [k, v]));
};

const base = { light: block(':root {'), dark: block(":root[data-theme='dark'] {") };
// Cobalto (the first palette) is the base itself; the others override the whole color group.
const [first, ...rest] = PALETTES;
const themes = { [`${first.id}/light`]: base.light, [`${first.id}/dark`]: base.dark };
let failed = false;

for (const { id } of rest) {
  const light = block(`:root[data-palette='${id}'] {`);
  const dark = block(`:root[data-palette='${id}'][data-theme='dark'] {`);
  const osDark = block(`:root[data-palette='${id}']:not([data-theme='light']) {`);
  if (JSON.stringify(dark) !== JSON.stringify(osDark)) {
    failed = true;
    console.log(`${id}: the OS-dark and explicit dark blocks differ`);
  }
  themes[`${id}/light`] = { ...base.light, ...light };
  themes[`${id}/dark`] = { ...base.dark, ...dark };
}

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const f = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => {
  const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
};

// [foreground, background, minimum]. 4.5 = body text, 3 = large text / UI components.
const pairs = [
  ['ink', 'bg', 4.5],
  ['ink', 'bg-alt', 4.5],
  ['ink', 'surface', 4.5],
  ['ink', 'accent-soft', 4.5],
  ['muted', 'bg', 4.5],
  ['muted', 'bg-alt', 4.5],
  ['muted', 'surface', 4.5],
  ['accent', 'bg', 4.5],
  ['accent', 'bg-alt', 4.5],
  ['accent', 'surface', 4.5],
  ['accent', 'accent-soft', 4.5],
  ['accent-ink', 'accent', 4.5],
  // Focus ring (UI component) against every surface it can sit on.
  ['focus', 'bg', 3],
  ['focus', 'bg-alt', 3],
  ['focus', 'surface', 3],
  // Before (bad, red) → after (good, green): text on cards, sections and badges…
  ['bad', 'surface', 4.5],
  ['bad', 'bg', 4.5],
  ['bad', 'bg-alt', 4.5],
  ['bad', 'bad-soft', 4.5],
  ['good', 'surface', 4.5],
  ['good', 'bg', 4.5],
  ['good', 'bg-alt', 4.5],
  ['good', 'good-soft', 4.5],
  // …and the bars (UI graphics) against their track and the card.
  ['bad-bar', 'bg-alt', 3],
  ['bad-bar', 'surface', 3],
  ['good-bar', 'bg-alt', 3],
  ['good-bar', 'surface', 3],
  ['line', 'surface', 1],
];

let checks = 0;
for (const [name, tokens] of Object.entries(themes)) {
  for (const [fg, bg, min] of pairs) {
    if (!tokens[fg] || !tokens[bg]) throw new Error(`Missing token --${fg} or --${bg} in ${name}`);
    const r = ratio(tokens[fg], tokens[bg]);
    const ok = r >= min;
    checks++;
    if (!ok) failed = true;
    console.log(`${name.padEnd(15)} ${fg.padEnd(11)} on ${bg.padEnd(11)} ${r.toFixed(2).padStart(5)}:1 (min ${min}) ${ok ? 'OK' : 'FAIL'}`);
  }
}
console.log(`${checks} checks, ${Object.keys(themes).length} palette × theme combinations: ${failed ? 'FAILED' : 'all pass'}`);
process.exit(failed ? 1 : 0);
