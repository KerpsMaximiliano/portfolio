/**
 * Fails the build when the site shows a character the committed web font
 * (src/assets/fonts/inter-tight-subset.woff2) does not have: it would render
 * in a fallback font. The font's own character map is read from the binary,
 * so a stale or wrong subset is caught too.
 *
 * Text checked, in every built page and asset:
 * - visible text (scripts, styles and SVG excluded) and text-bearing
 *   attributes (aria-label, title, alt, placeholder, data-* labels…);
 * - CSS `content` strings (inline styles and stylesheets);
 * - non-ASCII characters in client scripts and the search index (UI strings).
 *
 * Characters deliberately left to the system font are listed in ALLOWED.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import fontverter from 'fontverter';
import { Blob, Face } from 'harfbuzzjs';
import { OUT_DIR } from './out-dir.mjs';

const FONT = new URL('../src/assets/fonts/inter-tight-subset.woff2', import.meta.url);

/** Not in Inter Tight at all: arrows, status marks and key symbols are drawn by the system font. */
const ALLOWED = new Set(['←', '↑', '→', '↓', '↺', '✓', '✕', '⌘']);

/** Attributes that never hold text a visitor reads. */
const NON_TEXT = new Set([
  'href', 'src', 'srcset', 'sizes', 'class', 'id', 'style', 'd', 'viewbox', 'type', 'rel', 'content', 'name', 'lang', 'hreflang',
  'for', 'role', 'width', 'height', 'loading', 'decoding', 'fetchpriority', 'media', 'charset', 'property', 'crossorigin', 'as',
  'integrity', 'xmlns', 'fill', 'stroke', 'transform', 'points', 'x', 'y', 'cx', 'cy', 'r', 'rx', 'ry', 'x1', 'x2', 'y1', 'y2',
]);

const font = new Face(new Blob(await fontverter.convert(await readFile(FONT), 'sfnt')), 0);
const cmap = new Set(font.collectUnicodes());

const decode = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&(amp|lt|gt|quot|apos);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" })[e]);

const files = async function* (dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* files(p);
    else yield p;
  }
};

const cssContent = (css) => [...css.matchAll(/content:\s*(["'])((?:\\.|(?!\1).)*)\1/g)].map((m) => m[2]).join(' ');

const missing = new Map();
const check = (text, where, asciiToo = true) => {
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    if (cp < 0x20 || (!asciiToo && cp < 0x80) || cmap.has(cp) || ALLOWED.has(ch)) continue;
    // Combining accents in scripts are search normalization (a regex), never shown alone.
    if (!asciiToo && cp >= 0x300 && cp <= 0x36f) continue;
    if (!missing.has(ch)) missing.set(ch, where);
  }
};

for await (const file of files(OUT_DIR)) {
  if (file.endsWith('.html')) {
    const html = await readFile(file, 'utf8');
    const body = html.replace(/<head[\s\S]*?<\/head>/, ' ');
    check(decode(body.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ')), file);
    for (const [, name, value] of body.matchAll(/\s([a-zA-Z:-]+)="([^"]*)"/g)) {
      if (!NON_TEXT.has(name.toLowerCase()) && !name.startsWith('data-astro')) check(decode(value), `${file} [${name}]`);
    }
    for (const [, css] of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) check(cssContent(css), `${file} <style>`);
  } else if (file.endsWith('.css')) {
    check(cssContent(await readFile(file, 'utf8')), file);
  } else if (file.endsWith('.js') || file.endsWith('.json')) {
    check(await readFile(file, 'utf8'), file, false);
  }
}

if (missing.size) {
  for (const [ch, where] of missing) console.error(`Not in the web font: "${ch}" U+${ch.codePointAt(0).toString(16).toUpperCase()} (first in ${where})`);
  console.error('Add it to FONT_RANGES in src/lib/font.ts and run `npm run font` (or to ALLOWED if the font has no such glyph).');
  process.exit(1);
}
console.log(`Glyphs: every character the site shows is in the web font (${cmap.size} code points).`);
