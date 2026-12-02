import type { Localized } from '../i18n/types';

export const profile = {
  name: 'Maximiliano Kerps',
  fullName: 'Maximiliano Ezequiel Kerps',
  /** Single headline, used in the hero, the footer and social cards. */
  title: { es: 'Tech Lead · Arquitecto de Software · Senior Full-Stack (Angular · NestJS)', en: 'Tech Lead · Software Architect · Senior Full-Stack (Angular · NestJS)' } satisfies Localized,
  /** Job titles for structured data (the headline, split). */
  jobTitles: { es: ['Tech Lead', 'Arquitecto de Software', 'Senior Full-Stack Developer'], en: ['Tech Lead', 'Software Architect', 'Senior Full-Stack Developer'] },
  /** Hero eyebrow: what the owner is looking for, where and when. */
  availability: {
    es: 'Disponible para roles de Tech Lead / Arquitecto · Presencial por cliente · abierto a 100 % remoto · GMT-3',
    en: 'Open to Tech Lead / Architect roles · On-site for current client · open to fully remote · GMT-3',
  } satisfies Localized,
  /** The strongest result, in one sentence (home social card). Same claim as the meta description. */
  proof: {
    es: 'Llevé una plataforma crítica de 5+ caídas semanales a cero',
    en: 'Took a mission-critical platform from 5+ weekly outages to zero',
  } satisfies Localized,
  summary: {
    es: 'Diseño y lidero plataformas web. Me especializo en estabilizar servicios críticos y modernizar sistemas heredados sin detener la operación.',
    en: 'I design and lead web platforms. I specialize in stabilizing critical services and modernizing legacy systems without stopping operations.',
  } satisfies Localized,
  location: { es: 'Entre Ríos, Argentina', en: 'Entre Ríos, Argentina' } satisfies Localized,
  /** Work modes the owner is open to. */
  modes: {
    es: 'Remoto; híbrido o presencial según la ubicación',
    en: 'Remote; hybrid or on site depending on location',
  } satisfies Localized,
  timezone: 'GMT-3',
  /** Split so the address never appears in the HTML; assembled in the browser. */
  email: { user: 'maximilianokerps', domain: 'gmail.com' },
  links: {
    linkedin: 'https://www.linkedin.com/in/maximilianokerps/',
    github: 'https://github.com/KerpsMaximiliano',
  },
  now: {
    experienceId: 'aisa',
    projectSlug: 'muvin',
    role: {
      es: 'Líder Técnico y Arquitecto de Software',
      en: 'Tech Lead and Software Architect',
    } satisfies Localized,
    client: { es: 'Bolsa de Comercio de Rosario', en: 'Rosario Board of Trade' } satisfies Localized,
    /** One or two lines for the hero card; the company and client are shown above it. */
    summary: {
      es: 'MUVIN: plataforma crítica de cupos y Cartas de Porte Electrónicas para granos, fertilizantes y porcinos.',
      en: 'MUVIN: a mission-critical platform for unloading slots and electronic waybills for grain, fertilizer and livestock.',
    } satisfies Localized,
    /**
     * Hero card chips: eight tier A entries of the real MUVIN stack, no
     * categories. The full stack, grouped by category, is on the project page.
     */
    stack: ['angular', 'nestjs', 'typescript', 'nodejs', 'microservices', 'docker', 'azure', 'ci-cd'],
  },
  meta: {
    title: {
      es: 'Maximiliano Kerps · Tech Lead · Arquitecto · Senior Full-Stack',
      en: 'Maximiliano Kerps · Tech Lead · Architect · Senior Full-Stack',
    } satisfies Localized,
    description: {
      es: 'Tech Lead, Arquitecto de Software y Senior Full-Stack (Angular, NestJS, Node.js). Llevé una plataforma crítica de 5+ caídas semanales a cero. Abierto a 100 % remoto, GMT-3.',
      en: 'Tech Lead, Software Architect and Senior Full-Stack (Angular, NestJS, Node.js). Took a mission-critical platform from 5+ weekly outages to zero. Open to fully remote, GMT-3.',
    } satisfies Localized,
  },
};

export interface ImpactMetric {
  id: string;
  before: number;
  after: number;
  /** Display strings (may include ">", "<", "+"). */
  beforeLabel: string;
  afterLabel: string;
  /** Unit or rate shown next to the numbers ("por semana", "horas"). */
  unit?: Localized;
  label: Localized;
  /** Short caption (no final period: it is a label, not a paragraph). */
  detail?: Localized;
  /**
   * "neutral": a change in scale, not a win to celebrate (no green/red, no
   * percentage drop). Used for team size: fewer people is context, not a trophy.
   */
  tone?: 'neutral';
}

/** Before/after metrics from the current role. Source: cv.json, in plain Spanish. */
export const impact: ImpactMetric[] = [
  {
    id: 'outages',
    before: 5,
    after: 0,
    beforeLabel: '5+',
    afterLabel: '0',
    unit: { es: 'por semana', en: 'per week' },
    label: { es: 'Caídas del sistema', en: 'System outages' },
    detail: { es: 'Interrupciones del servicio, sus acciones y sus notificaciones', en: 'Service, action and notification failures' },
  },
  {
    id: 'incidents',
    before: 50,
    after: 10,
    beforeLabel: '>50',
    afterLabel: '<10',
    unit: { es: 'por sprint', en: 'per sprint' },
    label: { es: 'Incidencias de soporte', en: 'Support incidents' },
    detail: { es: 'Registradas en cada sprint', en: 'Logged in each sprint' },
  },
  {
    id: 'resolution',
    before: 72,
    after: 12,
    beforeLabel: '>72',
    afterLabel: '<12',
    unit: { es: 'horas', en: 'hours' },
    label: { es: 'Tiempo habitual de resolución', en: 'Typical resolution time' },
    detail: { es: 'Desde que se reporta una incidencia hasta que se resuelve', en: 'From the moment an incident is reported until it is solved' },
  },
  {
    id: 'team',
    before: 13,
    after: 5,
    beforeLabel: '13',
    afterLabel: '5',
    unit: { es: 'personas', en: 'people' },
    label: { es: 'Equipo que sostiene MUVIN', en: 'Team that runs MUVIN' },
    detail: { es: 'Incluidas evolutivas y mejoras', en: 'Including new features and improvements' },
    tone: 'neutral',
  },
  {
    id: 'memory',
    before: 120,
    after: 64,
    beforeLabel: '120',
    afterLabel: '64',
    unit: { es: 'GB', en: 'GB' },
    label: { es: 'Memoria del servidor de producción', en: 'Production server memory' },
  },
  {
    id: 'backups',
    before: 2,
    after: 1,
    beforeLabel: '2',
    afterLabel: '1',
    unit: { es: 'TB', en: 'TB' },
    label: { es: 'Copias de seguridad', en: 'Backups' },
    detail: { es: 'Con más del 60% de espacio libre', en: 'With over 60% free space' },
  },
];

/** `home: false`: listed on the education page only (an entry-level program says little next to a Tech Lead headline). */
export const education: ReadonlyArray<{ title: Localized; school: string; dates: string; home?: false }> = [
  {
    title: {
      es: 'Técnico Superior en Desarrollo de Software',
      en: 'Higher Technical Degree in Software Development',
    },
    school: 'Instituto de Estudios Superiores de Santa Fe',
    dates: '2021 – 2023',
  },
  {
    title: { es: 'Programa Full-stack', en: 'Full-stack Program' },
    school: 'Oracle Next Education (ONE)',
    dates: '2022 – 2023',
  },
  {
    title: { es: 'Web Full-Stack Jr.', en: 'Web Full-Stack Jr.' },
    school: 'Argentina 4.0',
    dates: '2022 – 2023',
    home: false,
  },
];

export const languages: ReadonlyArray<{ code: string; name: Localized; level: Localized }> = [
  { code: 'es', name: { es: 'Español', en: 'Spanish' }, level: { es: 'nativo', en: 'native' } },
  { code: 'en', name: { es: 'Inglés', en: 'English' }, level: { es: 'lectura técnica fluida, conversación básica (A2)', en: 'fluent technical reading, basic conversation (A2)' } },
];

export const languagesLine = (lang: 'es' | 'en') =>
  languages.map((l) => `${l.name[lang]}: ${l.level[lang]}`).join(' · ');
