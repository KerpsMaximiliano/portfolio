import type { Localized } from '../i18n/types';
import type { IndustryId } from './industries';

export type WorkMode = 'remote' | 'hybrid' | 'onsite';

/** Kind of organization: drives the wording ("empresa" vs "instituto") everywhere. */
export type OrgType = 'company' | 'institution' | 'freelance';

/** The short name in a language. */
export const shortOf = (e: Pick<Experience, 'short'>, lang: 'es' | 'en') => (typeof e.short === 'string' ? e.short : e.short[lang]);

export interface Experience {
  /** Also the URL slug of the company page. */
  id: string;
  company: Localized;
  type: OrgType;
  /** Short name for cards and chips; localized only when it is a word ("Consultoría"), not a brand. */
  short: string | Localized;
  role: Localized;
  /** ISO year-month. `null` end means current. Display labels are derived from these. */
  start: string;
  end: string | null;
  /** City or country, when it adds information. */
  place?: Localized;
  mode: WorkMode;
  /** Detail on the work mode (e.g. how often on site). */
  modeNote?: Localized;
  /** What the company or client does. */
  about: Localized;
  /** Meta description (search results, link previews) when `about` is over 160 characters. */
  meta?: Localized;
  context?: Localized;
  /** Extra line shown under the role (e.g. parallel engagement). */
  note?: Localized;
  confidential?: boolean;
  /** Technical or team leadership was part of the role (CV-backed). */
  lead?: boolean;
  industries: IndustryId[];
  /** Team size as stated in the CV (e.g. "~8", "13 → 5"). */
  team?: Localized;
  /** The one result that best sums up the role. Only CV-backed numbers. */
  /**
   * Key figure of the role. `steps` (first and last version of a migration)
   * also draws every intermediate version as a small ladder under it.
   */
  highlight?: { value: string; label: Localized; steps?: [number, number] };
  /** Registry ids (technologies and management practices) used in this role, beyond what its projects list. */
  stack: string[];
  /** Lightweight markup: **key figure or outcome** renders as <strong> (see lib/rich). */
  bullets: Localized[];
}

/**
 * Source of truth: C:\work\cv\cv-2026\data\cv.json (union of both CV variants),
 * rewritten in plain Spanish (no unneeded anglicisms). Work modes and the AISA
 * rename were confirmed by the owner after the CV was written.
 * Listed newest first by start date (sorted below, whatever the order here).
 */
const entries: Experience[] = [
  {
    id: 'aisa',
    company: { es: 'AISA (ex SaiLO)', en: 'AISA (formerly SaiLO)' },
    type: 'company',
    short: 'AISA',
    about: {
      es: 'Empresa de software que desarrolla y opera MUVIN para la Bolsa de Comercio de Rosario, la plataforma de logística de granos, fertilizantes y porcinos.',
      en: 'Software company that builds and runs MUVIN for the Rosario Board of Trade, the logistics platform for grain, fertilizer and livestock.',
    },
    industries: ['agro-logistics'],
    lead: true,
    team: { es: '13 → 5', en: '13 → 5' },
    highlight: {
      value: '5+ → 0',
      label: { es: 'caídas del sistema por semana', en: 'system outages per week' },
    },
    stack: [
      'angular', 'nestjs', 'typescript', 'nodejs', 'sql', 'prisma', 'mysql', 'redis', 'bull', 'nx', 'ionic',
      'yii2', 'php', 'docker', 'docker-swarm', 'gitlab', 'github-actions', 'azure', 'aws', 'gmail-api',
      'pubsub', 'swagger', 'erp', 'arca', 'microservices', 'gateway', 'rbac', 'legacy-modernization',
      'claude-code', 'codex', 'jira', 'ci-cd', 'cloud-migration', 'event-driven', 'performance',
      'tech-lead', 'team-lead', 'scrum', 'team-sizing', 'hiring', 'roadmap', 'client-relationship', 'service-management',
      'code-review', 'mentoring',
    ],
    role: {
      es: 'Líder Técnico y Arquitecto de Software',
      en: 'Tech Lead and Software Architect',
    },
    start: '2025-04',
    end: null,
    place: { es: 'Santa Fe, Argentina', en: 'Santa Fe, Argentina' },
    mode: 'onsite',
    confidential: true,
    context: {
      es: 'Proveedor de la Bolsa de Comercio de Rosario (BCR) para MUVIN, plataforma crítica que gestiona cupos y Cartas de Porte Electrónicas (CPE) de cereales, fertilizantes y porcinos.',
      en: 'Vendor to the Rosario Board of Trade (BCR) for MUVIN, a mission-critical platform that manages unloading slots and electronic waybills (CPE) for grain, fertilizer and livestock logistics.',
    },
    bullets: [
      {
        es: '**Eliminé las caídas del sistema**: de **al menos 5 por semana** a ninguna.',
        en: '**Eliminated system outages**: from **at least 5 a week** to none.',
      },
      {
        es: 'Incidencias **de más de 50 a menos de 10 por sprint** y resolución **de más de 72 a menos de 12 horas**.',
        en: 'Incidents **from over 50 to under 10 per sprint**, resolution **from over 72 to under 12 hours**.',
      },
      {
        es: '**Nueva arquitectura en Angular 22 y NestJS 11**: microservicios REST con gateway, junto a lo heredado.',
        en: '**New architecture on Angular 22 and NestJS 11**: REST microservices behind a gateway, beside the legacy.',
      },
      {
        es: '**Docker y CI/CD en GitHub Actions**, y **migración de desarrollo y QA de AWS a Azure**.',
        en: '**Docker and CI/CD on GitHub Actions**, and **DEV and QA migrated from AWS to Azure**.',
      },
      {
        es: '**Lidero un equipo multidisciplinario** con Scrum, que **redimensioné de 13 a 5 personas**.',
        en: '**Lead a cross-functional team** with Scrum, **resized from 13 to 5 people**.',
      },
      {
        es: '**Responsable técnico del servicio ante BCR**, con reporte al CTO y las decisiones sobre el equipo delegadas, incluidas incorporaciones y desvinculaciones.',
        en: '**Technically accountable for the service to BCR**, reporting to the CTO, with team decisions delegated to me, including hiring and offboarding.',
      },
      {
        es: '**Interlocutor técnico del Director y la PM de BCR**: evalúo alternativas para sus requerimientos y asisto a los Product Owners con el roadmap.',
        en: '**Technical counterpart to BCR’s Director and PM**: I weigh options for their requests and help the Product Owners shape the roadmap.',
      },
    ],
  },
  {
    id: 'travelier',
    company: { es: 'Travelier', en: 'Travelier' },
    type: 'company',
    short: 'Travelier',
    about: {
      es: 'Empresa de tecnología para el transporte de pasajeros: reserva y venta de pasajes de colectivo y tren, con un panel de gestión para operadores.',
      en: 'Passenger transport technology company: bus and train booking and ticketing, with a back office for operators.',
    },
    industries: ['travel'],
    lead: true,
    team: { es: '8 (de 40+)', en: '8 (of 40+)' },
    highlight: {
      value: '12 → 19',
      steps: [12, 19],
      label: { es: 'migración de versión de Angular', en: 'Angular version migration' },
    },
    stack: [
      'angular', 'typescript', 'rxjs', 'angular-material', 'ionic', 'capacitor', 'pwa', 'design-system',
      'feature-modules', 'hexagonal', 'legacy-modernization', 'performance', 'jira', 'tech-lead', 'team-lead', 'scrum',
    ],
    role: {
      es: 'Líder Técnico, Arquitecto de Software y Scrum Master',
      en: 'Tech Lead, Software Architect and Scrum Master',
    },
    start: '2024-10',
    end: '2025-04',
    mode: 'hybrid',
    modeNote: { es: 'un día por mes en la oficina', en: 'one day a month at the office' },
    confidential: true,
    context: {
      es: 'Plataforma de reserva y venta de pasajes de transporte (colectivos y trenes) con panel de gestión.',
      en: 'Booking and ticketing platform for bus and train travel, with a management back office.',
    },
    bullets: [
      {
        es: '**Lideré una célula de 8 personas** en un equipo de más de 40, también como Scrum Master.',
        en: '**Led an 8-person squad** within a 40+ person team, also as Scrum Master.',
      },
      {
        es: 'Frontend **de monolito a módulos por funcionalidad**, en **tres aplicaciones**: PWA, web y app móvil.',
        en: 'Frontend **from a monolith to feature modules**, across **three apps**: PWA, web and mobile.',
      },
      {
        es: '**Migré de Angular 12 a 19** con componentes standalone y carga diferida.',
        en: '**Migrated from Angular 12 to 19** with standalone components and lazy loading.',
      },
      {
        es: '**Kit de componentes reutilizable** sobre Angular Material, con un sistema de diseño Material Design 3.',
        en: '**Reusable UI kit** on Angular Material, with a Material Design 3 design system.',
      },
      {
        es: 'Participé en la adopción de **arquitectura hexagonal** en el backend.',
        en: 'Took part in adopting **hexagonal architecture** on the backend.',
      },
    ],
  },
  {
    id: 'kanddys',
    company: { es: 'Kanddys', en: 'Kanddys' },
    type: 'company',
    short: 'Kanddys',
    about: {
      es: 'Empresa de Estados Unidos que desarrolla LaIA, un comercio electrónico de flores y regalos con inteligencia artificial para productores y floristerías.',
      en: 'US company behind LaIA, an AI-powered flower and gift e-commerce platform for growers and florists.',
    },
    industries: ['ecommerce'],
    lead: true,
    team: { es: '9', en: '9' },
    highlight: {
      value: '98 → 104',
      label: { es: 'floristerías activas en la plataforma', en: 'active florists on the platform' },
    },
    stack: ['angular', 'nestjs', 'typescript', 'nodejs', 'pwa', 'capacitor', 'i18n', 'bff', 'google-maps', 'openai-api', 'performance', 'jira', 'tech-lead', 'team-lead', 'client-relationship'],
    role: { es: 'Líder Técnico Full-stack', en: 'Full-stack Tech Lead' },
    start: '2023-11',
    end: '2024-06',
    place: { es: 'Empresa de EE. UU. (Tulsa) · equipo hispanohablante', en: 'US company (Tulsa) · Spanish-speaking team' },
    mode: 'remote',
    context: {
      es: 'Comercio electrónico de flores y regalos para República Dominicana y Estados Unidos, con gestión logística para floristerías.',
      en: 'Flower and gift e-commerce for the Dominican Republic and the United States, with logistics management for florists.',
    },
    bullets: [
      {
        es: '**Lideré técnicamente un equipo de 9 personas**, con desarrollo full-stack en Angular y NestJS.',
        en: '**Technical lead for a 9-person team**, with full-stack work in Angular and NestJS.',
      },
      {
        es: '**Módulo de seguimiento logístico** con patrón BFF y las APIs de Google Maps y Routes.',
        en: '**Logistics tracking module** with the BFF pattern and the Google Maps and Routes APIs.',
      },
      {
        es: 'Una nueva forma de trabajo con los clientes **recuperó floristerías: de 98 a 104**.',
        en: 'A new way of working with customers **won back florists: from 98 to 104**.',
      },
      {
        es: '**Reduje un 15% el tiempo de carga inicial** con carga diferida y optimización de imágenes.',
        en: '**Cut initial load time by 15%** with lazy loading and image optimization.',
      },
      {
        es: '**Sistema modular de usuarios**: **cerca de 20% menos** de tiempo de desarrollo.',
        en: '**Modular user system**: **about 20% less** feature development time.',
      },
    ],
  },
  {
    id: 'freelance',
    company: { es: 'Consultora de software (confidencial)', en: 'Software consultancy (confidential)' },
    type: 'freelance',
    short: { es: 'Consultoría', en: 'Consulting' },
    role: {
      es: 'Consultor Frontend externo (independiente)',
      en: 'External Frontend Consultant (independent)',
    },
    start: '2023-06',
    end: '2024-02',
    mode: 'remote',
    note: {
      es: 'En paralelo con mi trabajo en i2T S.A. y luego en Kanddys, como contratista independiente de una consultora.',
      en: 'In parallel with my job at i2T S.A. and then at Kanddys, as an independent contractor for a consultancy.',
    },
    about: {
      es: 'Consultora de desarrollo de software que me asignaba proyectos de sus clientes. Cada uno era un rubro, un equipo y un problema distinto: desde estabilizar una aplicación heredada hasta construir un sitio desde cero.',
      en: 'Software consultancy that assigned me projects from its clients. Each one was a different industry, team and problem: from stabilizing an inherited app to building a site from scratch.',
    },
    meta: {
      es: 'Consultora de software que me asignaba proyectos de sus clientes: en cada uno, un rubro, un equipo y un problema distinto.',
      en: 'Software consultancy that assigned me projects from its clients: a different industry, team and problem each time.',
    },
    industries: ['manufacturing', 'real-estate', 'institutional', 'hr-safety', 'fashion', 'telecom'],
    stack: ['angular', 'typescript', 'javascript', 'html', 'css', 'rxjs'],
    bullets: [
      {
        es: '**Proyectos Angular para 6 clientes**: sistemas de gestión, PWA, app móvil, mapas y firma digital.',
        en: '**Angular projects for 6 clients**: management systems, PWAs, a mobile app, maps and e-signatures.',
      },
      {
        es: 'La mayoría eran **bases de código existentes que había que entender rápido** para corregirlas.',
        en: 'Most were **existing codebases I had to understand quickly** to fix or extend.',
      },
    ],
  },
  {
    id: 'i2t',
    company: { es: 'i2T S.A.', en: 'i2T S.A.' },
    type: 'company',
    short: 'i2T',
    about: {
      es: 'Empresa de software de Santa Fe con clientes de salud, banca y sector público: sistemas de gestión, accesibilidad web e inteligencia de negocios.',
      en: 'Software company from Santa Fe with clients in health, banking and the public sector: management systems, web accessibility and business intelligence.',
    },
    industries: ['health', 'banking', 'public-sector'],
    lead: true,
    team: { es: '~8', en: '~8' },
    highlight: {
      value: '3',
      label: { es: 'bancos auditados en accesibilidad (WCAG)', en: 'banks audited for accessibility (WCAG)' },
    },
    stack: ['angular', 'typescript', 'drupal', 'php', 'powerbi', 'accessibility', 'scrum', 'tech-lead', 'gitlab'],
    role: {
      es: 'Desarrollador Full-stack, Líder Técnico y Scrum Master',
      en: 'Full-stack Developer, Tech Lead and Scrum Master',
    },
    start: '2022-10',
    end: '2023-09',
    place: { es: 'Santa Fe, Argentina', en: 'Santa Fe, Argentina' },
    mode: 'onsite',
    bullets: [
      {
        es: '**Lideré el proyecto AMS para Sancor Salud** como desarrollador full-stack y líder de un equipo de unas 8 personas, a cargo de la gestión técnica.',
        en: '**Led the AMS project for Sancor Salud** as full-stack developer and lead of a team of about 8 people, in charge of technical management.',
      },
      {
        es: 'Propuse Scrum en mi equipo y terminó **adoptado en toda la empresa**.',
        en: 'Proposed Scrum in my team and **the whole company adopted it**.',
      },
      {
        es: '**Auditorías WCAG para 3 bancos**, Drupal 7 a 9 y Power BI para el Poder Judicial.',
        en: '**WCAG audits for 3 banks**, Drupal 7 to 9 and Power BI for the Judiciary.',
      },
    ],
  },
  {
    id: 'ies',
    company: {
      es: 'Instituto de Estudios Superiores de Santa Fe',
      en: 'Instituto de Estudios Superiores de Santa Fe',
    },
    type: 'institution',
    short: 'IES Santa Fe',
    about: {
      es: 'Instituto de educación superior de Santa Fe donde me recibí de Técnico Superior en Desarrollo de Software y luego fui docente.',
      en: 'Higher education institute in Santa Fe where I earned my Software Development degree and later taught.',
    },
    industries: ['education'],
    stack: ['teaching', 'design-patterns'],
    role: { es: 'Docente', en: 'Lecturer' },
    start: '2023-03',
    end: '2023-11',
    place: { es: 'Santa Fe, Argentina', en: 'Santa Fe, Argentina' },
    mode: 'onsite',
    note: {
      es: 'A tiempo parcial, en paralelo con mi trabajo en i2T S.A.',
      en: 'Part-time, in parallel with my job at i2T S.A.',
    },
    bullets: [
      {
        es: '**Docente de Lógica y Estructura de Datos**: algoritmos, ingeniería de software y patrones de diseño.',
        en: '**Taught Logic and Data Structures**: algorithms, software engineering and design patterns.',
      },
      {
        es: 'Diseñé y corregí **trabajos prácticos y exámenes**.',
        en: 'Designed and graded **assignments and exams**.',
      },
    ],
  },
];

export const experience: Experience[] = [...entries].sort((a, b) => b.start.localeCompare(a.start));
