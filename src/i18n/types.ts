export const LANGS = ['es', 'en'] as const;
export type Lang = (typeof LANGS)[number];

/** A string available in every supported language. */
export type Localized = Record<Lang, string>;

export const otherLang = (lang: Lang): Lang => (lang === 'es' ? 'en' : 'es');

/** Builds a Localized value: L('Hola', 'Hello'). */
export const L = (es: string, en: string): Localized => ({ es, en });
