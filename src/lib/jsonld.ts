/**
 * Structured data (schema.org JSON-LD). One Person, identified by a stable
 * @id, that every other node points to: the home page describes it in full,
 * project pages name it as author, and breadcrumbs (Crumbs.astro) mirror the
 * visible trail. Validate after a deploy at https://validator.schema.org/.
 */
import { SITE_URL } from '../config';
import type { Lang } from '../i18n/types';

export const abs = (path: string) => new URL(path, SITE_URL).href;

/** The same Person in every language and on every page. */
export const PERSON_ID = abs('/#person');
export const WEBSITE_ID = abs('/#website');

export const personRef = { '@id': PERSON_ID } as const;

export type JsonLd = Record<string, unknown>;

/** Wraps nodes in one document with a shared context. */
export const graph = (...nodes: JsonLd[]): JsonLd => ({ '@context': 'https://schema.org', '@graph': nodes });

export const websiteNode = (lang: Lang, name: string): JsonLd => ({
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: abs('/'),
  name,
  inLanguage: lang === 'es' ? 'es-AR' : 'en',
  publisher: personRef,
});

/** One trail item per level, absolute URLs; the last one is the current page. */
export const breadcrumbNode = (items: Array<{ name: string; path: string }>): JsonLd => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.name,
    item: abs(item.path),
  })),
});
