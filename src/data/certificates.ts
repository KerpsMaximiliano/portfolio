import type { Localized } from '../i18n/types';
import raw from './certificates.tsv?raw';
import { getTech } from './tech';

/**
 * One certified course. The data comes from ./certificates.tsv, a copy of the
 * certificate index kept with the CV sources (certificados/indice.tsv).
 */
export interface Certificate {
  name: string;
  issuer: string;
  /** ISO year-month. */
  date: string;
  url?: string;
  topic: TopicId;
}

export type TopicId =
  | 'angular'
  | 'javascript'
  | 'typescript'
  | 'css'
  | 'testing'
  | 'quality'
  | 'fundamentals'
  | 'java'
  | 'professional';

export const topics: ReadonlyArray<{ id: TopicId; label: Localized }> = [
  { id: 'angular', label: { es: 'Angular', en: 'Angular' } },
  { id: 'javascript', label: { es: 'JavaScript', en: 'JavaScript' } },
  { id: 'typescript', label: { es: 'TypeScript', en: 'TypeScript' } },
  { id: 'css', label: { es: 'HTML, CSS y frontend', en: 'HTML, CSS and frontend' } },
  { id: 'testing', label: { es: 'Testing', en: 'Testing' } },
  { id: 'quality', label: { es: 'Accesibilidad, UX, SEO y rendimiento', en: 'Accessibility, UX, SEO and performance' } },
  { id: 'fundamentals', label: { es: 'Fundamentos e ingeniería', en: 'Fundamentals and engineering' } },
  { id: 'java', label: { es: 'Java', en: 'Java' } },
  { id: 'professional', label: { es: 'Habilidades profesionales', en: 'Professional skills' } },
];

/** First matching rule wins; order matters (e.g. "Angular Unit Testing" is testing). */
const rules: ReadonlyArray<[TopicId, RegExp]> = [
  ['testing', /unit testing/i],
  ['quality', /accessibility|lighthouse|optimization|seo|ux/i],
  ['angular', /angular/i],
  ['typescript', /typescript/i],
  ['javascript', /javascript/i],
  ['css', /css|html|sass|tailwind|materialize|frontend|front-end|web$|programación web/i],
  ['java', /java/i],
  ['fundamentals', /logical|software|computing|git|programación|programming|introducción/i],
  ['professional', /.*/],
];

const MONTHS: Record<string, string> = {
  ene: '01', feb: '02', mar: '03', abr: '04', may: '05', jun: '06',
  jul: '07', ago: '08', sep: '09', oct: '10', nov: '11', dic: '12',
};

/** "nov. de 2023" → "2023-11". */
const parseDate = (value: string): string => {
  const match = /^(\w{3})\.? de (\d{4})$/.exec(value.trim());
  if (!match) throw new Error(`Unexpected certificate date: "${value}"`);
  const month = MONTHS[match[1]!.toLowerCase()];
  if (!month) throw new Error(`Unknown month in "${value}"`);
  return `${match[2]}-${month}`;
};

const classify = (name: string): TopicId => rules.find(([, re]) => re.test(name))![0];

export const certificates: readonly Certificate[] = raw
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((line) => {
    const [, name = '', issuer = '', date = '', url = ''] = line.split('\t');
    const cert: Certificate = {
      name: name.trim(),
      issuer: issuer.trim(),
      date: parseDate(date),
      topic: classify(name),
    };
    if (url.trim()) cert.url = url.trim();
    return cert;
  })
  .sort((a, b) => b.date.localeCompare(a.date) || a.name.localeCompare(b.name));

/**
 * Certificate → technology mapping for the technology pages. Explicit,
 * reviewed keywords on the course name only (whole words, case-insensitive):
 * a course is listed under a technology only when its title names it. No
 * inference ("Angular Unit Testing" is not assumed to be Jasmine).
 * Listed technologies (tiers A and B) show them on their page; studied entries
 * (evidence "study") show them in the technologies page's studied section.
 * Other tier C entries (SEO) have no mapping: Formación only.
 * [tech id, include pattern, optional exclude pattern]
 */
const techRules: ReadonlyArray<readonly [string, RegExp, RegExp?]> = [
  ['angular', /\bangular\b/i],
  ['angular-cdk', /\bcdk\b/i],
  ['javascript', /\bjavascript\b/i],
  ['typescript', /\btypescript\b/i],
  ['html', /\bhtml5?\b/i],
  // "Tailwind CSS" courses are about Tailwind, not CSS itself.
  ['css', /\bcss3?\b/i, /tailwind/i],
  ['sass', /\bsass\b/i],
  ['tailwind', /\btailwind\b/i],
  ['ssr', /\bssr\b/i],
  ['accessibility', /\baccessibility\b/i],
  ['rest', /\brest apis?\b/i],
  // Studied (no professional use): Java SE / Java courses, not JavaScript.
  ['java', /\bjava\b/i],
  ['materialize', /\bmaterialize\b/i],
  ['lighthouse', /\blighthouse\b/i],
];

export const certificatesFor = (techId: string): Certificate[] => {
  const rules = techRules.filter(([id]) => id === techId);
  return certificates.filter((c) => rules.some(([, include, exclude]) => include.test(c.name) && !exclude?.test(c.name)));
};

// Unknown ids fail the build; tier C only when studied (shown in the studied section).
for (const [id] of techRules) {
  const tech = getTech(id);
  if (tech.tier === 'C' && tech.evidence !== 'study') throw new Error(`Certificates mapped to tier C tech "${id}"`);
}

/** Issuers sorted by number of certificates. */
export const issuers = [...new Set(certificates.map((c) => c.issuer))]
  .map((name) => ({ name, count: certificates.filter((c) => c.issuer === name).length }))
  .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

export const issuerSlug = (name: string) =>
  name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
