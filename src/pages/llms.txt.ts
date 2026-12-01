import type { APIRoute } from 'astro';
import { SITE_URL } from '../config';
import { profile, languagesLine } from '../data/profile';
import { experience } from '../data/experience';
import { projects, titleOf } from '../data/projects';
import { paths } from '../i18n/paths';
import { cvFor } from '../lib/cv';
import { periodLabel, MODE_LABEL, usedCategories, techName } from '../lib/derive';

/**
 * /llms.txt: plain-text summary for AI assistants and crawlers, so answers
 * about this profile come from the source instead of guesses.
 */
export const GET: APIRoute = () => {
  const abs = (p: string) => new URL(p, SITE_URL).href;
  const cvs = [...new Map((['es', 'en'] as const).flatMap((l) => {
    const cv = cvFor(l);
    return cv ? [[cv.href, cv] as const] : [];
  })).values()];
  const body = [
    `# ${profile.fullName}`,
    '',
    `> ${profile.jobTitles.en.join(' and ')} (Angular, NestJS), based in ${profile.location.en} (${profile.timezone}). Work mode: ${profile.modes.en.toLowerCase()}.`,
    '',
    profile.summary.en,
    '',
    `Languages: ${languagesLine('en')}.`,
    '',
    '## Experience',
    ...experience.map(
      (e) =>
        `- ${e.role.en} at ${e.company.en} (${periodLabel(e.start, e.end, 'en')}, ${MODE_LABEL[e.mode].en.toLowerCase()}): ${abs(paths.experience('en', e.id))}`,
    ),
    '',
    '## Projects',
    ...projects.map((p) => `- [${titleOf(p, 'en')}](${abs(paths.project('en', p.slug))}): ${p.tagline.en}`),
    '',
    '## Technologies by category',
    ...usedCategories().map(
      (c) => `- [${c.label.en}](${abs(paths.techCategory('en', c.id))}): ${c.items.map((u) => techName(u.tech, 'en')).join(', ')}`,
    ),
    '',
    '## Pages',
    `- [Home (Spanish)](${abs(paths.home('es'))})`,
    `- [Home (English)](${abs(paths.home('en'))})`,
    `- [Technologies](${abs(paths.section('en', 'tech'))})`,
    `- [AI-assisted engineering](${abs(paths.section('en', 'ai'))})`,
    `- [Education](${abs(paths.section('en', 'education'))})`,
    `- [Contact](${abs(paths.section('en', 'contact'))})`,
    '',
    // One line per distinct PDF (the English one only once it exists); no section without a PDF.
    ...(cvs.length
      ? [
          '## CV',
          ...cvs.map((cv) => `- [CV, Tech Lead and Software Architect (PDF, ${cv.lang === 'es' ? 'Spanish' : 'English'})](${abs(cv.href)})`),
          '',
        ]
      : []),
    '## Elsewhere',
    `- LinkedIn: ${profile.links.linkedin}`,
    `- GitHub: ${profile.links.github}`,
    '',
  ].join('\n');

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
