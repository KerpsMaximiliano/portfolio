/**
 * Build-time search index for the command palette, one per language
 * (/search-index.es.json, /search-index.en.json). Short keys keep it small;
 * the palette fetches it only when it is first opened.
 */
import { t } from '../i18n/ui';
import { paths, type Section } from '../i18n/paths';
import type { Lang } from '../i18n/types';
import { experience, shortOf } from '../data/experience';
import { projects, titleOf, clientOf } from '../data/projects';
import { industries } from '../data/industries';
import { certificates } from '../data/certificates';
import { usedCategories, techName, usageEvidence, studiedTech, ORG_LABEL, periodLabel, monthLabel, entriesLabel } from './derive';
import { getCategory } from '../data/tech';

export type SearchGroup = 'pages' | 'projects' | 'companies' | 'tech' | 'certificates';

export interface SearchEntry {
  /** Group. */
  g: SearchGroup;
  /** Title. */
  t: string;
  /** Subtitle (empty: none shown). */
  s: string;
  /** URL. */
  u: string;
  /** Extra words that should match but are not shown. */
  k?: string;
}

export const searchGroups = (lang: Lang): Record<SearchGroup, string> =>
  lang === 'es'
    ? { pages: 'Páginas', projects: 'Proyectos', companies: 'Empresas e instituciones', tech: 'Tecnologías', certificates: 'Certificados' }
    : { pages: 'Pages', projects: 'Projects', companies: 'Companies and institutions', tech: 'Technologies', certificates: 'Certificates' };

export const searchIndex = (lang: Lang): SearchEntry[] => {
  const ui = t(lang);
  const sections: Section[] = ['experience', 'projects', 'tech', 'ai', 'education', 'contact'];
  // Pages need no subtitle: the title says it all. Order: Inicio, Experiencia, Proyectos, Tecnologías, IA, Formación, Contacto.
  const pages: SearchEntry[] = [
    { g: 'pages', t: ui.home, s: '', u: paths.home(lang) },
    ...sections.map((s) => ({ g: 'pages' as const, t: ui.nav[s], s: '', u: paths.section(lang, s) })),
  ];
  const projectEntries: SearchEntry[] = projects.map((p) => ({
    g: 'projects',
    t: titleOf(p, lang),
    s: `${clientOf(p, lang)} · ${p.tagline[lang]}`,
    u: paths.project(lang, p.slug),
    k: industries[p.industry][lang],
  }));
  const companies: SearchEntry[] = experience.map((e) => ({
    g: 'companies',
    t: shortOf(e, lang),
    s: `${e.role[lang]} · ${periodLabel(e.start, e.end, lang)}`,
    u: paths.experience(lang, e.id),
    k: `${e.company[lang]} ${ORG_LABEL[e.type][lang]}`,
  }));
  const tech: SearchEntry[] = usedCategories().flatMap((c) => [
    { g: 'tech' as const, t: c.label[lang], s: entriesLabel(c.items, lang, ui.tech.count), u: paths.techCategory(lang, c.id) },
    ...c.items.map((u) => ({
      g: 'tech' as const,
      t: techName(u.tech, lang),
      // Category, then where it was applied (evidence, never a date).
      s: [c.label[lang], ...usageEvidence(u, lang)].join(' · '),
      u: paths.tech(lang, u.tech.id),
      k: u.tech.summary[lang],
    })),
  ]);
  // Studied entries: labeled as such, with their own page.
  const studied: SearchEntry[] = studiedTech().map((tech) => ({
    g: 'tech',
    t: techName(tech, lang),
    s: `${ui.tech.studiedTag} · ${getCategory(tech.kind).label[lang]}`,
    u: paths.tech(lang, tech.id),
    k: tech.summary[lang],
  }));
  const certs: SearchEntry[] = certificates.map((c) => ({
    g: 'certificates',
    t: c.name,
    s: `${c.issuer} · ${monthLabel(c.date, lang)}`,
    u: `${paths.section(lang, 'education')}#certs`,
  }));
  return [...pages, ...projectEntries, ...companies, ...tech, ...studied, ...certs];
};
