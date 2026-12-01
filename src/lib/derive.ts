/**
 * Relations computed from the data files, so counts and durations are never
 * typed by hand (and never drift from the source data).
 */
import { experience, shortOf, type Experience, type OrgType, type WorkMode } from '../data/experience';
import { projects, type Project, titleOf } from '../data/projects';
import { industries as industryNames, type IndustryId } from '../data/industries';
import { ai } from '../data/ai';
import { techList, techKinds, getTech, type Tech, type TechKind, type TechCategory, type TechTier } from '../data/tech';
import type { Lang, Localized } from '../i18n/types';

/** Build date, used as "now" for ongoing roles. */
const NOW = new Date();
const nowYm = `${NOW.getFullYear()}-${String(NOW.getMonth() + 1).padStart(2, '0')}`;

const toIndex = (ym: string) => {
  const [y, m] = ym.split('-').map(Number) as [number, number];
  return y * 12 + (m - 1);
};

/** Inclusive month count: Jun 2023 – Feb 2024 = 9 months. */
export const months = (start: string, end: string | null) => toIndex(end ?? nowYm) - toIndex(start) + 1;

export const durationLabel = (m: number, lang: Lang): string => {
  const y = Math.floor(m / 12);
  const r = m % 12;
  const part = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const [yy, mm] = lang === 'es' ? [['año', 'años'], ['mes', 'meses']] : [['year', 'years'], ['month', 'months']];
  const out: string[] = [];
  if (y) out.push(part(y, yy![0]!, yy![1]!));
  if (r || !y) out.push(part(r, mm![0]!, mm![1]!));
  return out.join(lang === 'es' ? ' y ' : ' ');
};

/** Spanish: capitalized abbreviation with period ("Abr."); English: "Apr". */
const MONTHS: Record<Lang, string[]> = {
  es: ['Ene.', 'Feb.', 'Mar.', 'Abr.', 'May.', 'Jun.', 'Jul.', 'Ago.', 'Sep.', 'Oct.', 'Nov.', 'Dic.'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

export const monthLabel = (ym: string, lang: Lang) => {
  const [y, m] = ym.split('-').map(Number) as [number, number];
  return `${MONTHS[lang][m - 1]} ${y}`;
};

/** "Abr. 2025 – Actualidad", "Nov. 2023 – Jun. 2024", "Apr 2025 – Present". */
export const periodLabel = (start: string, end: string | null, lang: Lang) =>
  `${monthLabel(start, lang)} – ${end ? monthLabel(end, lang) : lang === 'es' ? 'Actualidad' : 'Present'}`;

/** Machine-readable range for <time> elements. */
export const periodISO = (start: string, end: string | null) => ({ start, end: end ?? nowYm });

/* ---------- Tech ---------- */

export const techName = (tech: Tech, lang: Lang) => (typeof tech.name === 'string' ? tech.name : tech.name[lang]);

/** "Angular 17" when the project pins a version. */
export const techLabel = (id: string, lang: Lang, versions?: Record<string, string>) => {
  const name = techName(getTech(id), lang);
  const v = versions?.[id];
  return v ? `${name} ${v}` : name;
};

/*
 * Chip geometry for cardChips, estimated from ProjectCard.astro's CSS. Change
 * these together with that CSS (chip font size, padding, icon, gap, card
 * breakpoints); the layout test checks no card ever wraps to a third row.
 */
/** Icon, inline padding and border of one chip, in px. */
const CHIP_CHROME_PX = 40;
/** Average width of one label character at the chip's 0.82rem font, in px. */
const CHIP_CHAR_PX = 6.2;
/** Gap between chips (.chips gap), in px. */
const CHIP_GAP_PX = 7.2;
/** Chip-list width of the narrowest card on any screen: three columns just above 56rem. */
const CHIPS_NARROW_PX = 215;
/** Chip-list width from which a card shows its extra chips (the CSS hides them below it). */
const CHIPS_WIDE_PX = 300;

/**
 * Project-card chips that never take more than two rows. Flex wrap lays chips
 * out in order, so the packer does too: a chip that does not fit in what is
 * left of the second row is skipped and a shorter one after it may still fit.
 * - Base chips (up to `base`) fit the narrowest chip list (CHIPS_NARROW_PX).
 * - Extra chips (up to `extra` more) fit a CHIPS_WIDE_PX list; cards mark them
 *   so narrower cards hide them again (ProjectCard.astro).
 */
export const cardChips = (
  ids: readonly string[],
  lang: Lang,
  versions?: Record<string, string>,
  { base = 4, extra = 2, narrow = CHIPS_NARROW_PX, wide = CHIPS_WIDE_PX, gap = CHIP_GAP_PX } = {},
) => {
  const est = (id: string) => CHIP_CHROME_PX + techLabel(id, lang, versions).length * CHIP_CHAR_PX;
  /** Flex-wrap simulation over a fixed width (two rows at most): places a chip or says it does not fit. */
  const rows = (width: number) => {
    const rowWidths = [0];
    return (w: number) => {
      const last = rowWidths.length - 1;
      const used = rowWidths[last]!;
      if (used === 0 || used + gap + w <= width) {
        rowWidths[last] = used === 0 ? w : used + gap + w;
        return true;
      }
      const onLastRow = rowWidths.length === 2;
      if (onLastRow || w > width) return false;
      rowWidths.push(w);
      return true;
    };
  };
  const placeNarrow = rows(narrow);
  const baseIds: string[] = [];
  for (const id of ids) {
    if (baseIds.length === base) break;
    if (placeNarrow(est(id))) baseIds.push(id);
  }
  const placeWide = rows(wide);
  baseIds.forEach((id) => placeWide(est(id)));
  const extraIds: string[] = [];
  for (const id of ids) {
    if (extraIds.length === extra) break;
    if (baseIds.includes(id)) continue;
    if (placeWide(est(id))) extraIds.push(id);
  }
  // Base first, then extras: the same order both simulations used.
  return [...baseIds.map((id) => ({ id, extra: false })), ...extraIds.map((id) => ({ id, extra: true }))];
};

/* Studied entries (evidence "study", see tech.ts): never professional evidence. */

export const isStudied = (id: string) => getTech(id).evidence === 'study';

/** Studied entries, in registry category order, for the technologies page's last section. */
export const studiedTech = (): Tech[] => {
  const rank = new Map(techKinds.map((k, i) => [k.id, i]));
  return techList.filter((t) => t.evidence === 'study').sort((a, b) => rank.get(a.kind)! - rank.get(b.kind)!);
};

// A studied entry listed in a project or role would count as professional use: fail the build.
for (const owner of [...projects.map((p) => ({ name: p.slug, ids: p.tech })), ...experience.map((e) => ({ name: e.id, ids: e.stack }))]) {
  for (const id of owner.ids) if (getTech(id).evidence === 'study') throw new Error(`Studied tech "${id}" listed in "${owner.name}"`);
}

/* Tiers (see tech.ts): A and B are listed (cards, pages, index); C is detail only. */

const TIER_RANK: Record<TechTier, number> = { A: 0, B: 1, C: 2 };

export const isListed = (id: string) => getTech(id).tier !== 'C';

/** Tier A first, then B, then C; the original order within a tier (stable sort). */
export const byTierId = (a: string, b: string) => TIER_RANK[getTech(a).tier] - TIER_RANK[getTech(b).tier];

/** Listed ids (tiers A and B), tier A first. */
export const listedIds = (ids: readonly string[]) => ids.filter(isListed).sort(byTierId);

/** Tier C ids, for a project's compact "Other tools" list. */
export const otherIds = (ids: readonly string[]) => ids.filter((id) => !isListed(id));

/** Registry ids grouped by category, in the registry's display order, tier A first in each group. */
export const groupByKind = (ids: string[]) =>
  techKinds
    .map((k) => ({ kind: k.id, label: k.label, ids: ids.filter((id) => getTech(id).kind === k.id).sort(byTierId) }))
    .filter((g) => g.ids.length > 0);

export interface TechUsage {
  tech: Tech;
  projects: Project[];
  experiences: Experience[];
  /** Earliest project or role start (YYYY-MM): a sort tie-breaker only, never shown (time is not evidence). */
  firstStart: string;
  /** Projects + roles, the relevance weight shown in the UI. */
  weight: number;
}

const experienceTech = (exp: Experience) =>
  new Set([...exp.stack, ...projects.filter((p) => p.experienceId === exp.id).flatMap((p) => p.tech)]);

export const techUsage = (id: string): TechUsage => {
  const tech = getTech(id);
  const ps = projects.filter((p) => p.tech.includes(id));
  const es = experience.filter((e) => experienceTech(e).has(id));
  const starts = [...ps.map((p) => p.start), ...es.map((e) => e.start)].sort();
  return {
    tech,
    projects: ps,
    experiences: es,
    firstStart: starts[0] ?? nowYm,
    weight: ps.length + es.length,
  };
};

/** Every entry, of any tier, that appears in at least one project or role. */
export const usedAnyTier = (): TechUsage[] =>
  techList.map((t) => techUsage(t.id)).filter((u) => u.weight > 0);

/**
 * Every listed entry (tiers A and B) that appears in at least one project or
 * role: the ones with a card, a page, an OG image and a search entry.
 */
export const usedTech = (): TechUsage[] => usedAnyTier().filter((u) => u.tech.tier !== 'C');

/**
 * Every entry with its own page: listed entries in use, studied entries, and
 * the AI tools named on the AI page (a tool used in a role or project gets a
 * page even when its tier keeps it out of the listings).
 */
let paged: Set<string> | undefined;
const pagedSet = () =>
  (paged ??= new Set([
    ...usedTech().map((u) => u.tech.id),
    ...studiedTech().map((t) => t.id),
    ...ai.tools.map((t) => t.techId).filter((id) => techUsage(id).weight > 0),
  ]));

export const pagedTechIds = (): string[] => [...pagedSet()];

export const hasPage = (id: string) => pagedSet().has(id);

export const usedOfKind = (kind: TechKind) => usedTech().filter((u) => u.tech.kind === kind);

/** Tier A first; then most used; ties go to the one used earliest. */
export const byWeight = (a: TechUsage, b: TechUsage) =>
  TIER_RANK[a.tech.tier] - TIER_RANK[b.tech.tier] || b.weight - a.weight || a.firstStart.localeCompare(b.firstStart);

/**
 * Where an entry was applied, as evidence instead of time: a count of
 * projects and of organizations, or the name when there is only one (a "1"
 * says nothing). E.g. ["5 proyectos", "3 empresas"] or ["MUVIN", "AISA"].
 */
export const usageEvidence = (u: TechUsage, lang: Lang): string[] => {
  const n = u.projects.length;
  const c = u.experiences.length;
  const projectsPart = n === 0 ? undefined : n === 1 ? titleOf(u.projects[0]!, lang) : `${n} ${lang === 'es' ? 'proyectos' : 'projects'}`;
  const orgsPart = c === 0 ? undefined : c === 1 ? shortOf(u.experiences[0]!, lang) : `${c} ${orgNoun(u.experiences, lang).toLowerCase()}`;
  return [projectsPart, orgsPart].filter((s): s is string => Boolean(s));
};

/**
 * Industries an entry was applied in: those of its projects, plus those of
 * the roles where it was used with no project of that role listing it.
 */
export const usageIndustries = (u: TechUsage): IndustryId[] => {
  const ids = new Set<IndustryId>(u.projects.map((p) => p.industry));
  for (const e of u.experiences) {
    const own = projectsOf(e.id).filter((p) => p.tech.includes(u.tech.id));
    if (!own.length) e.industries.forEach((i) => ids.add(i));
  }
  return [...ids];
};

/**
 * A "Ver <categoría>" link adds value only when the category has at least 3
 * entries and the place that links to it does not already show all of them.
 */
export const categoryLinkAddsValue = (total: number, shownInPlace: number) => total >= 3 && shownInPlace < total;

/** A count of entries, or the entry's name when there is only one (a "1" says nothing). */
export const entriesLabel = (items: readonly TechUsage[], lang: Lang, count: (n: number) => string) =>
  items.length === 1 ? techName(items[0]!.tech, lang) : count(items.length);

/** Categories with at least one used entry, in display order, with their entries sorted by use. */
export const usedCategories = (): Array<TechCategory & { items: TechUsage[] }> =>
  techKinds
    .map((k) => ({ ...k, items: usedOfKind(k.id).sort(byWeight) }))
    .filter((k) => k.items.length > 0);

/* ---------- Experience ---------- */

export const projectsOf = (experienceId: string) => projects.filter((p) => p.experienceId === experienceId);

export const experienceTechIds = (exp: Experience) => [...experienceTech(exp)];

export const experienceIndustries = (exp: Experience) => [
  ...new Set([...exp.industries, ...projectsOf(exp.id).map((p) => p.industry)]),
];

export const experienceById = (id: string) => {
  const exp = experience.find((e) => e.id === id);
  if (!exp) throw new Error(`Unknown experience id: "${id}"`);
  return exp;
};

export const MODE_LABEL: Record<WorkMode, Localized> = {
  remote: { es: 'Remoto', en: 'Remote' },
  hybrid: { es: 'Híbrido', en: 'Hybrid' },
  onsite: { es: 'Presencial', en: 'On site' },
};

/** Singular label for the kind of organization ("Empresa", "Instituto"…). */
export const ORG_LABEL: Record<OrgType, Localized> = {
  company: { es: 'Empresa', en: 'Company' },
  institution: { es: 'Instituto', en: 'Institute' },
  freelance: { es: 'Trabajo independiente', en: 'Freelance' },
};

/**
 * Collective noun for a set of roles: "Empresas" unless an institution is in
 * the set ("Empresas e instituciones", or "Instituto" alone), so an
 * educational institute is never called a company.
 */
export const orgNoun = (exps: Experience[], lang: Lang): string => {
  const inst = exps.filter((e) => e.type === 'institution').length;
  const other = exps.length - inst;
  if (inst && !other) return inst === 1 ? ORG_LABEL.institution[lang] : lang === 'es' ? 'Institutos' : 'Institutes';
  if (inst) return lang === 'es' ? 'Empresas e instituciones' : 'Companies and institutions';
  if (other === 1) return ORG_LABEL.company[lang];
  return lang === 'es' ? 'Empresas' : 'Companies';
};

export const modeLabel = (exp: Experience, lang: Lang) =>
  exp.modeNote ? `${MODE_LABEL[exp.mode][lang]}: ${exp.modeNote[lang]}` : MODE_LABEL[exp.mode][lang];

/**
 * The role's headline result. Roles without a CV metric but with several
 * projects (the consultancy period) get one computed from the data.
 */
export const highlightFor = (exp: Experience, lang: Lang): { value: string; label: string; steps?: number[] } | undefined => {
  if (exp.highlight) {
    const { value, label, steps } = exp.highlight;
    return {
      value,
      label: label[lang],
      ...(steps && { steps: Array.from({ length: steps[1] - steps[0] + 1 }, (_, i) => steps[0] + i) }),
    };
  }
  const ps = projectsOf(exp.id);
  if (ps.length < 2) return undefined;
  const clients = new Set(ps.map((p) => p.client)).size;
  const inds = experienceIndustries(exp).length;
  return {
    value: String(ps.length),
    label:
      lang === 'es'
        ? `proyectos para ${clients} clientes de ${inds} rubros distintos`
        : `projects for ${clients} clients across ${inds} industries`,
  };
};

/* ---------- Stats (always 3 or 6 cells, never a bare "1") ---------- */

export interface Stat {
  label: string;
  value: string;
  href?: string;
}

/**
 * Trims a candidate list to exactly 6 or 3 cells so grids never leave a hole.
 * Returns [] when there are fewer than 3 candidates.
 */
export const fitStats = (items: Stat[]): Stat[] => (items.length >= 6 ? items.slice(0, 6) : items.length >= 3 ? items.slice(0, 3) : []);

/** A count, or the item's name when there is only one (a "1" says nothing). */
const countOrName = (
  n: number,
  name: () => string,
  labels: { one: string; many: string },
  href?: () => string,
): Stat | undefined => {
  if (n === 0) return undefined;
  if (n === 1) {
    const stat: Stat = { label: labels.one, value: name() };
    const link = href?.();
    if (link) stat.href = link;
    return stat;
  }
  return { label: labels.many, value: String(n) };
};

type StatLabels = {
  duration: string;
  mode: string;
  team: string;
  project: string;
  projects: string;
  industry: string;
  industries: string;
  framework: string;
  frameworks: string;
  clients: string;
};

/**
 * Candidate facts for a company, in priority order. `withHeader` adds the
 * facts that the company page header does not already show (duration, mode).
 */
export const companyStats = (
  exp: Experience,
  lang: Lang,
  L: StatLabels,
  projectHref: (slug: string) => string,
  { withHeader = true } = {},
): Stat[] => {
  const ps = projectsOf(exp.id);
  const inds = experienceIndustries(exp);
  const frameworks = experienceTechIds(exp).filter((id) => getTech(id).kind === 'framework');
  const clients = new Set(ps.map((p) => p.client)).size;
  const candidates: Array<Stat | undefined> = [
    withHeader ? { label: L.duration, value: durationLabel(months(exp.start, exp.end), lang) } : undefined,
    withHeader ? { label: L.mode, value: MODE_LABEL[exp.mode][lang] } : undefined,
    exp.team ? { label: L.team, value: exp.team[lang] } : undefined,
    countOrName(ps.length, () => titleOf(ps[0]!, lang), { one: L.project, many: L.projects }, () => projectHref(ps[0]!.slug)),
    countOrName(inds.length, () => industryNames[inds[0]!][lang], { one: L.industry, many: L.industries }),
    countOrName(frameworks.length, () => techName(getTech(frameworks[0]!), lang), { one: L.framework, many: L.frameworks }),
    clients > 1 ? { label: L.clients, value: String(clients) } : undefined,
    withHeader ? undefined : { label: L.mode, value: MODE_LABEL[exp.mode][lang] },
  ];
  return fitStats(candidates.filter((s): s is Stat => Boolean(s)));
};

/** Career-wide totals: 4 facts computed from the data (no framework or industry counts: they never added up across pages). */
export const careerTotals = () => ({
  // Year of the first leadership role: scope, not a year count, next to "Architect".
  leadSince: experience.filter((e) => e.lead).map((e) => e.start.slice(0, 4)).sort()[0] ?? '',
  // Companies only: the institute where I taught is not one.
  companies: experience.filter((e) => e.type !== 'institution').length,
  projects: projects.length,
  leadRoles: experience.filter((e) => e.lead).length,
});

/* ---------- Projects ---------- */

/** Same company first, then by number of shared technologies. */
export const relatedProjects = (project: Project, limit = 3): Project[] =>
  projects
    .filter((p) => p.slug !== project.slug)
    .map((p) => ({
      p,
      score:
        (p.experienceId === project.experienceId ? 100 : 0) +
        (p.client === project.client ? 50 : 0) +
        p.tech.filter((t) => project.tech.includes(t)).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ p }) => p);

export const localized = (value: Localized, lang: Lang) => value[lang];
