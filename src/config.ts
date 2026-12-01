/**
 * Public origin of the site: the canonical domain (apex, no www). The
 * pages.dev address and www redirect here with a 301 (Cloudflare Bulk
 * Redirects). Keep the Sitemap line in public/robots.txt in sync.
 */
export const SITE_URL = 'https://maximilianokerps.com';

/**
 * Accent palettes (light and dark variants in src/styles/global.css, every
 * one checked by scripts/contrast.mjs).
 * Visitors pick one in the header theme control (saved in localStorage);
 * DEFAULT_PALETTE applies otherwise.
 */
export const PALETTES = [
  { id: 'cobalto', label: { es: 'Cobalto', en: 'Cobalt' } },
  { id: 'pino', label: { es: 'Pino', en: 'Pine' } },
  { id: 'indigo', label: { es: 'Índigo', en: 'Indigo' } },
  { id: 'terracota', label: { es: 'Terracota', en: 'Terracotta' } },
] as const;

export type PaletteId = (typeof PALETTES)[number]['id'];

export const DEFAULT_PALETTE: PaletteId = 'cobalto';

/**
 * Cloudflare Web Analytics (cookieless, no consent banner needed).
 * With `enabled`, the CSP in dist/_headers allows its two origins.
 * - `injectedByPages`: the Pages project has Web Analytics on in automatic
 *   mode, so Cloudflare adds the beacon to every page at the edge; the site
 *   must not add a second one (double counting).
 * - Otherwise the site adds the beacon itself, with `token`.
 */
export const ANALYTICS = {
  enabled: true,
  injectedByPages: true,
  // Site token of the maximilianokerps Pages project (public: it ships in every page).
  token: '67565512e02f4f0e864c924e9b4eca95',
};
