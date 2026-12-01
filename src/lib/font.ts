/**
 * The site's web font: Inter Tight, subset by scripts/subset-font.mjs to the
 * characters and weights below (src/assets/fonts/inter-tight-subset.woff2).
 * Shared by that script, the @font-face in Layout (unicode-range and weight
 * range) and scripts/check-glyphs.mjs (every character a page uses is here).
 */

/** Code point ranges kept, inclusive. */
export const FONT_RANGES: ReadonlyArray<readonly [number, number]> = [
  // Printable ASCII.
  [0x20, 0x7e],
  // Latin-1 symbols: no-break space, ¡, ©, «, °, ·, », ¿…
  [0xa0, 0xbf],
  // Spanish letters: Á É Í Ñ Ó Ú Ü á é í ñ ó ú ü.
  [0xc1, 0xc1],
  [0xc9, 0xc9],
  [0xcd, 0xcd],
  [0xd1, 0xd1],
  [0xd3, 0xd3],
  [0xda, 0xda],
  [0xdc, 0xdc],
  [0xe1, 0xe1],
  [0xe9, 0xe9],
  [0xed, 0xed],
  [0xf1, 0xf1],
  [0xf3, 0xf3],
  [0xfa, 0xfa],
  [0xfc, 0xfc],
  // Typography: – — ‘ ’ “ ” • … € ™ −. (Inter Tight has no arrows: the system font draws them.)
  [0x2013, 0x2014],
  [0x2018, 0x2019],
  [0x201c, 0x201d],
  [0x2022, 0x2022],
  [0x2026, 0x2026],
  [0x20ac, 0x20ac],
  [0x2122, 0x2122],
  [0x2212, 0x2212],
];

/** Weight axis kept (the CSS uses 400–750). */
export const FONT_WEIGHT = { min: 400, max: 750 } as const;

const hex = (n: number) => n.toString(16).toUpperCase();

/** The @font-face unicode-range for FONT_RANGES. */
export const fontUnicodeRange = FONT_RANGES.map(([a, b]) => (a === b ? `U+${hex(a)}` : `U+${hex(a)}-${hex(b)}`)).join(',');

export const inFont = (cp: number) => FONT_RANGES.some(([a, b]) => cp >= a && cp <= b);
