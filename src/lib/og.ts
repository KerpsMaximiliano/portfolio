/**
 * Open Graph cards, generated at build time from the data, for the pages
 * people actually share: home, the section pages, every project and every
 * experience entry. The registry maps a page path to the text on its card;
 * Layout looks the page up by path and falls back to the card of its closest
 * parent (a technology page uses the technologies card), or the home card.
 * Fewer cards keep the build fast (each one is a satori + sharp render).
 */
import { t } from '../i18n/ui';
import { paths, type Section } from '../i18n/paths';
import { LANGS, type Lang } from '../i18n/types';
import { profile } from '../data/profile';
import { projects, titleOf, clientOf } from '../data/projects';
import { experience } from '../data/experience';
import { periodLabel } from './derive';

export interface OgCard {
  key: string;
  lang: Lang;
  /** "home": the profile card (availability, role, proof); "page": everything else. */
  variant: 'home' | 'page';
  kicker: string;
  title: string;
  sub: string;
  /** Home card only: the strongest result, in one line. */
  proof?: string;
}

/** "/en/projects/laia/" → "en-projects-laia"; "/" → "index". */
export const ogKey = (path: string) => path.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'index';

export const ogUrl = (path: string) => `/og/${ogKey(path)}.png`;

const sectionTitle = (lang: Lang, s: Section): string => {
  const ui = t(lang);
  switch (s) {
    case 'experience':
      return ui.experience.homeTitle;
    case 'projects':
      return ui.projects.homeTitle;
    case 'tech':
      return ui.tech.homeTitle;
    case 'ai':
      return ui.ai.title;
    case 'education':
      return ui.education.teaser;
    case 'contact':
      return ui.contact.homeTitle;
  }
};

const build = (): Map<string, OgCard> => {
  const cards = new Map<string, OgCard>();
  const add = (path: string, card: Omit<OgCard, 'key'>) => cards.set(path, { key: ogKey(path), ...card });

  for (const lang of LANGS) {
    const ui = t(lang);
    add(paths.home(lang), {
      lang,
      variant: 'home',
      kicker: profile.availability[lang],
      title: profile.title[lang],
      sub: lang === 'es' ? 'Angular · NestJS · Node.js · Microservicios' : 'Angular · NestJS · Node.js · Microservices',
      proof: profile.proof[lang],
    });

    // The name is already on every card (top row): section cards add the role.
    const byline = profile.title[lang];
    for (const s of ['experience', 'projects', 'tech', 'ai', 'education', 'contact'] as const) {
      add(paths.section(lang, s), { lang, variant: 'page', kicker: ui.nav[s], title: sectionTitle(lang, s), sub: byline });
    }
    for (const p of projects) {
      add(paths.project(lang, p.slug), { lang, variant: 'page', kicker: clientOf(p, lang), title: titleOf(p, lang), sub: p.tagline[lang] });
    }
    for (const e of experience) {
      add(paths.experience(lang, e.id), {
        lang,
        variant: 'page',
        kicker: `${ui.nav.experience} · ${periodLabel(e.start, e.end, lang)}`,
        title: e.company[lang],
        sub: e.role[lang],
      });
    }
  }
  return cards;
};

export const ogCards = build();

/** Text alternative of a card: what the image shows. */
const altOf = (c: OgCard) => (c.variant === 'home' ? `${profile.name}: ${c.title}. ${c.proof}` : `${c.kicker}: ${c.title}. ${profile.name}`);

/**
 * The page's own card, else its closest parent's ("/a/b/c/" → "/a/b/" →
 * "/a/"), else the home card; with the alt text of the card actually used.
 */
export const ogFor = (path: string): { url: string; alt: string } => {
  for (let p = path; p.length > 1; p = p.replace(/[^/]+\/$/, '')) {
    const card = ogCards.get(p);
    if (card) return { url: ogUrl(p), alt: altOf(card) };
  }
  const home = path.startsWith('/en/') ? '/en/' : '/';
  return { url: ogUrl(home), alt: altOf(ogCards.get(home)!) };
};
