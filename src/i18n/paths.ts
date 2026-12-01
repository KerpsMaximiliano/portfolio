import type { Lang } from './types';
import { getTech, getCategory, type TechKind } from '../data/tech';
import { hasPage } from '../lib/derive';

/** Route segments per language. Spanish lives at the root, English under /en/. */
const SEG = {
  es: {
    experience: 'experiencia',
    projects: 'proyectos',
    tech: 'tecnologias',
    education: 'formacion',
    ai: 'ia',
    contact: 'contacto',
  },
  en: {
    experience: 'experience',
    projects: 'projects',
    tech: 'technologies',
    education: 'education',
    ai: 'ai',
    contact: 'contact',
  },
} as const;

export type Section = keyof (typeof SEG)['es'];

const root = (lang: Lang) => (lang === 'es' ? '/' : '/en/');

export const paths = {
  home: root,
  section: (lang: Lang, section: Section) => `${root(lang)}${SEG[lang][section]}/`,
  experience: (lang: Lang, id: string) => `${root(lang)}${SEG[lang].experience}/${id}/`,
  project: (lang: Lang, slug: string) => `${root(lang)}${SEG[lang].projects}/${slug}/`,
  /** Category landing page: /tecnologias/lenguajes/. */
  techCategory: (lang: Lang, kind: TechKind) => `${root(lang)}${SEG[lang].tech}/${getCategory(kind).slug[lang]}/`,
  /** Tech detail, nested under its category: /tecnologias/frameworks/angular/. */
  tech: (lang: Lang, id: string) => {
    const tech = getTech(id);
    // One rule for which entries have a page (hasPage in lib/derive): a link to any other is a bug.
    if (!hasPage(id)) throw new Error(`Tech "${id}" has no page`);
    return `${paths.techCategory(lang, tech.kind)}${id}/`;
  },
};

/** Both language versions of a section page, for hreflang and the language switch. */
export const sectionAlternates = (section: Section) => ({
  es: paths.section('es', section),
  en: paths.section('en', section),
});

export const alternatesFor = <A extends unknown[]>(fn: (lang: Lang, ...args: A) => string, ...args: A) => ({
  es: fn('es', ...args),
  en: fn('en', ...args),
});
