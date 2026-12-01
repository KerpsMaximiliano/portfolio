/**
 * Builds the site's web font: Inter Tight (variable, from
 * @fontsource-variable/inter-tight) cut down to the characters and the weight
 * range in src/lib/font.ts. About 24 KB instead of 45 KB.
 *
 * The output is committed (src/assets/fonts/). Run `npm run font` after
 * changing FONT_RANGES or FONT_WEIGHT; scripts/check-glyphs.mjs (part of the
 * build) fails if a page uses a character the font does not have.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';
import { FONT_RANGES, FONT_WEIGHT } from '../src/lib/font.ts';

const SOURCE = fileURLToPath(
  new URL('../node_modules/@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2', import.meta.url),
);
const OUT = fileURLToPath(new URL('../src/assets/fonts/inter-tight-subset.woff2', import.meta.url));

let text = '';
for (const [a, b] of FONT_RANGES) for (let cp = a; cp <= b; cp++) text += String.fromCodePoint(cp);

const source = await readFile(SOURCE);
const out = await subsetFont(source, text, {
  targetFormat: 'woff2',
  variationAxes: { wght: { min: FONT_WEIGHT.min, max: FONT_WEIGHT.max } },
});
await writeFile(OUT, out);
console.log(`font: ${source.length} → ${out.length} bytes (${OUT})`);
