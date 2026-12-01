import type { Localized } from '../i18n/types';
import type { IndustryId } from './industries';

export interface Metric {
  /** Optional "before" value; when present the UI renders a before → after comparison. */
  before?: string;
  value: string;
  label: Localized;
}

/** The project name in a language (most names are brands and the same in both). */
export const titleOf = (p: Pick<Project, 'title'>, lang: 'es' | 'en') => (typeof p.title === 'string' ? p.title : p.title[lang]);

/** The client's name in a language: its English name when it has one ("Rosario Board of Trade"). */
export const clientOf = (p: Pick<Project, 'client' | 'clientEn'>, lang: 'es' | 'en') => (lang === 'en' && p.clientEn) || p.client;

export interface Project {
  slug: string;
  /** A name; localized only when part of it is a word ("Administración"). */
  title: string | Localized;
  client: string;
  /** The client's usual English name, when it has one; proper names stay as they are. */
  clientEn?: string;
  /** Experience entry this project belongs to (see experience.ts). */
  experienceId: 'aisa' | 'travelier' | 'kanddys' | 'freelance' | 'i2t';
  featured: boolean;
  /** ISO year-month. */
  start: string;
  end: string | null;
  industry: IndustryId;
  /** Version labels shown next to a tech, e.g. { angular: '17' }. */
  versions?: Record<string, string>;
  tagline: Localized;
  summary: Localized;
  /** Meta description (search results, link previews) when the summary is over 160 characters. */
  meta?: Localized;
  objective: Localized;
  role: Localized;
  contributions: Localized[];
  /** Tech ids (see tech.ts). */
  tech: string[];
  /**
   * Original Cloudinary public ids, used only by scripts/fetch-images.mjs.
   * The site serves the downloaded copies from src/assets/projects/<slug>/.
   */
  images?: string[];
  /** Client work without public screenshots. */
  confidential?: boolean;
  /** Architecture narrative for confidential case studies. */
  architecture?: { before: Localized; after: Localized; points: Array<{ title: Localized; text: Localized }> };
  /** Result cards, for projects without before/after data in profile.impact. */
  metrics?: Metric[];
  /**
   * Before/after metrics shared with the role's impact chart (ids in
   * profile.impact): the project page shows them as that same chart. Set
   * either this or `metrics`, not both (ProjectView fails the build).
   */
  impact?: string[];
  links: { site?: string; repo?: string };
}

/**
 * MUVIN and Travelier come from cv.json (confidential, no screenshots).
 * The rest are case studies migrated from the previous site; metrics that only
 * appeared there, and not in the CV, were left out on purpose.
 */
export const projects: Project[] = [
  {
    slug: 'muvin',
    title: 'MUVIN',
    client: 'Bolsa de Comercio de Rosario',
    clientEn: 'Rosario Board of Trade',
    experienceId: 'aisa',
    featured: true,
    start: '2025-04',
    end: null,
    industry: 'agro-logistics',
    versions: { angular: '22', nestjs: '11' },
    confidential: true,
    tagline: {
      es: 'Plataforma crítica de logística de granos',
      en: 'Mission-critical grain logistics platform',
    },
    summary: {
      es: 'Plataforma de la Bolsa de Comercio de Rosario que gestiona cupos de descarga y Cartas de Porte Electrónicas (CPE) de cereales, fertilizantes y porcinos.',
      en: 'Rosario Board of Trade platform that manages unloading slots and electronic waybills (CPE) for grain, fertilizer and livestock logistics.',
    },
    objective: {
      es: 'Estabilizar un servicio en situación crítica, con riesgo de pérdida del cliente, y modernizar su arquitectura sin detener la operación.',
      en: 'Stabilize a service in a critical state, with the client at risk, and modernize its architecture without stopping operations.',
    },
    role: {
      es: 'Líder Técnico y Arquitecto de Software: responsable técnico del servicio ante la BCR, con reporte al CTO de la empresa.',
      en: 'Tech Lead and Software Architect: technical owner of the service for BCR, reporting to the company CTO.',
    },
    contributions: [
      {
        es: '**Eliminé las caídas del sistema**, que ocurrían **al menos 5 veces por semana**.',
        en: '**Eliminated system outages** that happened **at least 5 times a week**.',
      },
      {
        es: '**Nueva arquitectura** en Angular 22 y NestJS 11: microservicios REST con gateway, junto a lo heredado.',
        en: '**New architecture** on Angular 22 and NestJS 11: REST microservices behind a gateway, beside the legacy.',
      },
      {
        es: '**Integraciones** con ARCA, STOP y ERPs, y correos procesados con Gmail API y Google Pub/Sub.',
        en: '**Integrations** with ARCA, STOP and ERPs, plus emails processed through the Gmail API and Pub/Sub.',
      },
      {
        es: '**Docker y CI/CD** en GitHub Actions, y **migración de desarrollo y QA de AWS a Azure**.',
        en: '**Docker and CI/CD** on GitHub Actions, and **DEV and QA migrated from AWS to Azure**.',
      },
      {
        es: '**Infraestructura optimizada**: memoria **de 120 a 64 GB** y copias de seguridad **de 2 a 1 TB**.',
        en: '**Leaner infrastructure**: memory **from 120 to 64 GB** and backups **from 2 to 1 TB**.',
      },
    ],
    architecture: {
      before: {
        es: 'Aplicaciones heredadas en Yii2 (PHP) y paneles en Angular 4/6, con caídas frecuentes.',
        en: 'Legacy Yii2 (PHP) applications and Angular 4/6 panels, with frequent outages.',
      },
      after: {
        es: 'Servicios NestJS 11 detrás de un gateway y front-ends en Angular 22, con lo heredado en convivencia mientras se migra por dominios.',
        en: 'NestJS 11 services behind a gateway and Angular 22 front-ends, with the legacy running alongside while it is migrated domain by domain.',
      },
      points: [
        {
          title: { es: 'API gateway', en: 'API gateway' },
          text: { es: 'Punto de entrada único para todas las aplicaciones.', en: 'Single entry point for every app.' },
        },
        {
          title: { es: 'Colas en segundo plano', en: 'Background queues' },
          text: { es: 'Redis y Bull para correos, adjuntos y documentos, fuera del camino de cada petición.', en: 'Redis and Bull for emails, attachments and documents, off the request path.' },
        },
        {
          title: { es: 'Datos por dominio', en: 'Data per domain' },
          text: { es: 'Esquemas separados con Prisma y una réplica de solo lectura para las consultas pesadas.', en: 'Separate Prisma schemas and a read-only replica for heavy queries.' },
        },
        {
          title: { es: 'Roles y permisos', en: 'Roles and permissions' },
          text: { es: 'Un servicio RBAC dedicado, compartido por las aplicaciones.', en: 'A dedicated RBAC service shared by the apps.' },
        },
        {
          title: { es: 'Tres entornos', en: 'Three environments' },
          text: { es: 'Contenedores Docker orquestados con Docker Swarm en desarrollo, certificación y producción.', en: 'Docker containers orchestrated with Docker Swarm in development, staging and production.' },
        },
      ],
    },
    impact: ['outages', 'incidents', 'resolution', 'memory'],
    tech: [
      'angular', 'nestjs', 'typescript', 'nodejs', 'prisma', 'mysql', 'redis', 'bull', 'nx', 'ionic', 'yii2',
      'php', 'rest', 'swagger', 'rbac', 'docker', 'docker-swarm', 'gitlab', 'github-actions', 'azure', 'aws',
      'gmail-api', 'pubsub', 'erp', 'arca', 'excel', 'microservices', 'gateway', 'legacy-modernization',
      'ci-cd', 'cloud-migration', 'event-driven', 'performance',
      // Libraries and tooling from the repositories' package.json and composer.json manifests.
      'rxjs', 'ngrx', 'ngxs', 'angular-material', 'angular-cdk', 'ngx-translate', 'kendo', 'handsontable',
      'tailwind', 'chartjs', 'apexcharts', 'leaflet', 'quill', 'socketio', 'sequelize', 'ioredis',
      'class-validator', 'class-transformer', 'joi', 'zod', 'axios', 'jwt', 'multer', 'piscina', 'lodash',
      'date-fns', 'moment', 'guzzle', 'jspdf', 'mpdf', 'exceljs', 'sheetjs', 'phpspreadsheet', 'google-maps',
      'module-federation', 'pwa', 'i18n', 'jest', 'cypress', 'jasmine', 'karma', 'supertest', 'codeception',
      'eslint', 'prettier',
    ],
    links: {},
  },
  {
    slug: 'travelier',
    title: 'Travelier',
    client: 'Travelier',
    experienceId: 'travelier',
    featured: false,
    start: '2024-10',
    end: '2025-04',
    industry: 'travel',
    versions: { angular: '19' },
    confidential: true,
    tagline: {
      es: 'Modernización de una plataforma de pasajes',
      en: 'Modernizing a ticketing platform',
    },
    summary: {
      es: 'Plataforma de reserva y venta de pasajes de colectivo y tren, con panel de gestión para operadores.',
      en: 'Bus and train booking and ticketing platform, with a management back office for operators.',
    },
    objective: {
      es: 'Modernizar un frontend monolítico y llevarlo a web, PWA y dispositivos móviles.',
      en: 'Modernize a monolithic frontend and take it to web, PWA and mobile.',
    },
    role: {
      es: 'Líder Técnico, Arquitecto de Software y Scrum Master de una célula de 8 personas, dentro de un equipo de más de 40.',
      en: 'Tech Lead, Software Architect and Scrum Master of an 8-person squad within a 40+ person team.',
    },
    contributions: [
      {
        es: '**De monolito a módulos por funcionalidad** en tres apps: panel PWA, web de ventas y app con Ionic.',
        en: '**From a monolith to feature modules** in three apps: PWA back office, sales site and Ionic app.',
      },
      {
        es: '**Migración de Angular 12 a 19** con componentes standalone y carga diferida.',
        en: '**Migration from Angular 12 to 19** with standalone components and lazy loading.',
      },
      {
        es: '**Kit de componentes reutilizable** sobre Angular Material, con Material Design 3.',
        en: '**Reusable UI kit** on Angular Material, with Material Design 3.',
      },
      {
        es: '**Funcionamiento sin conexión** con service workers y adopción de arquitectura hexagonal en el backend.',
        en: '**Offline support** with service workers, and hexagonal architecture adopted on the backend.',
      },
    ],
    metrics: [
      { before: '12', value: '19', label: { es: 'versión de Angular', en: 'Angular version' } },
      { value: '3', label: { es: 'aplicaciones: panel de gestión, web y móvil', en: 'apps: back office, web and mobile' } },
      { value: '8', label: { es: 'personas en la célula', en: 'people in the squad' } },
    ],
    tech: [
      'angular', 'typescript', 'rxjs', 'angular-material', 'ionic', 'capacitor', 'pwa', 'design-system',
      'feature-modules', 'hexagonal', 'legacy-modernization', 'performance', 'scrum', 'jira',
    ],
    links: {},
  },
  {
    slug: 'laia',
    title: 'LaIA',
    client: 'Kanddys',
    experienceId: 'kanddys',
    featured: true,
    start: '2023-11',
    end: '2024-06',
    industry: 'ecommerce',
    tagline: {
      es: 'Comercio electrónico con inteligencia artificial',
      en: 'AI-powered e-commerce',
    },
    summary: {
      es: 'Plataforma de comercio electrónico para productores de flores de Estados Unidos y República Dominicana: venta directa al consumidor o como proveedores de otras tiendas, con gestión logística.',
      en: 'E-commerce platform for flower growers in the United States and the Dominican Republic: direct-to-consumer sales or supplying other stores, with logistics management.',
    },
    meta: {
      es: 'E-commerce para productores de flores de EE. UU. y República Dominicana: venta directa al consumidor o como proveedores de otras tiendas.',
      en: 'E-commerce platform for flower growers in the US and the Dominican Republic: direct-to-consumer sales or supplying other stores.',
    },
    objective: {
      es: 'Ampliar el alcance de los productores con inventario, análisis de ventas, recomendaciones personalizadas y seguimiento de entregas en una sola plataforma.',
      en: 'Extend growers’ reach with inventory, sales analytics, personalized recommendations and delivery tracking in a single platform.',
    },
    role: {
      es: 'Empecé configurando la PWA y pasé a ser Líder Técnico Full-stack de un equipo de 9 personas.',
      en: 'I started by setting up the PWA and became Full-stack Tech Lead of a 9-person team.',
    },
    contributions: [
      {
        es: '**Sistema modular de usuarios**: **cerca de 20% menos** de tiempo de desarrollo de funcionalidades.',
        en: '**Modular user system**: **about 20% less** new-feature development time.',
      },
      {
        es: '**Carga diferida y optimización de imágenes**: **15% menos** de tiempo de carga inicial.',
        en: '**Lazy loading and image optimization**: **15% faster** initial load.',
      },
      {
        es: '**Módulo de seguimiento logístico** con patrón BFF y las APIs de Google Maps y Routes.',
        en: '**Logistics tracking module** using the BFF pattern and the Google Maps and Routes APIs.',
      },
      {
        es: '**Recomendaciones de productos** con IA generativa (API de OpenAI).',
        en: '**Product recommendations** with generative AI (OpenAI API).',
      },
      {
        es: '**Lineamientos de código** y arquitectura de carpetas para todo el equipo.',
        en: '**Code guidelines** and folder architecture for the whole team.',
      },
    ],
    tech: ['angular', 'nestjs', 'typescript', 'ngrx', 'graphql', 'apollo', 'socketio', 'capacitor', 'pwa', 'i18n', 'google-maps', 'openai-api', 'bff', 'performance', 'mongodb', 'firebase', 'figma', 'jira'],
    images: ['laia_kja2it', 'laia-2_xy68wb', 'laia-3_hmnxsg', 'laia-4_bbqe9a', 'laia-5_wlcnpt', 'laia-6_wjfa5l'],
    links: {
      repo: 'https://github.com/KerpsMaximiliano?tab=repositories&q=kanddys',
    },
  },
  {
    slug: 'nitrophyl',
    title: 'Nitrophyl',
    client: 'Nitrophyl S.A.',
    experienceId: 'freelance',
    featured: true,
    start: '2023-09',
    end: '2024-02',
    industry: 'manufacturing',
    tagline: {
      es: 'Validación de ensayos de laboratorio',
      en: 'Lab test validation system',
    },
    summary: {
      es: 'PWA para validar pruebas de laboratorio y gestionar recursos y clientes en el control de calidad de la empresa.',
      en: 'PWA to validate lab tests and manage resources and customers for the company’s quality control.',
    },
    objective: {
      es: 'Reemplazar la carga manual en Excel por cálculos automáticos y reducir el tiempo de armado de documentación y resultados.',
      en: 'Replace manual Excel work with automatic calculations and reduce the time spent producing documentation and results.',
    },
    role: {
      es: 'Desarrollador principal de frontend.',
      en: 'Lead frontend developer.',
    },
    contributions: [
      {
        es: '**Formularios reactivos** con validaciones complejas para la carga de ensayos.',
        en: '**Reactive forms** with complex validation for test data entry.',
      },
      {
        es: '**Interfaz** con Angular Material y Fuse Theme.',
        en: '**User interface** built with Angular Material and Fuse Theme.',
      },
      {
        es: '**Corrección de errores críticos** e integración de servicios.',
        en: '**Fixed critical bugs** and integrated services.',
      },
    ],
    tech: ['angular', 'typescript', 'rxjs', 'angular-material', 'fuse', 'tailwind', 'i18n', 'apexcharts', 'pdf', 'pwa', 'asana'],
    images: ['nitrophyl_awzeth', 'nitrophyl-2_hknhf9', 'nitrophyl-3_icuxfi', 'nitrophyl-4_egntpd', 'nitrophyl-5_gfggn2', 'nitrophyl-6_dk0qz2'],
    links: { repo: 'https://github.com/KerpsMaximiliano/nitrophyl' },
  },
  {
    slug: 'terraz',
    title: 'Terraz',
    client: 'Terraz Desarrollos Urbanos',
    experienceId: 'freelance',
    featured: true,
    start: '2023-08',
    end: '2024-01',
    industry: 'real-estate',
    versions: { angular: '17' },
    tagline: { es: 'Sitio de desarrollos inmobiliarios', en: 'Real estate developer website' },
    summary: {
      es: 'Sitio web de una desarrolladora inmobiliaria: proyectos, ubicación, comodidades y opciones de inversión.',
      en: 'Website for a real estate developer: projects, locations, amenities and investment options.',
    },
    objective: {
      es: 'Renovar la presencia online de la empresa y captar potenciales clientes.',
      en: 'Refresh the company’s online presence and capture leads.',
    },
    role: {
      es: 'Desarrollé el sitio completo en Angular 17, con Firebase como backend.',
      en: 'Built the whole site in Angular 17, with Firebase as the backend.',
    },
    contributions: [
      {
        es: '**Asistente con Gemini** para responder consultas de los visitantes.',
        en: '**Gemini-powered assistant** to answer visitor questions.',
      },
      {
        es: '**Integración de Google Maps**, envío de correos y Google Analytics.',
        en: '**Google Maps**, email delivery and Google Analytics integration.',
      },
      {
        es: '**Diseño adaptable** con carga eficiente y redimensionamiento de imágenes.',
        en: '**Responsive design** with efficient loading and image resizing.',
      },
      {
        es: '**Firebase** para autenticación y almacenamiento de datos.',
        en: '**Firebase** for authentication and data storage.',
      },
    ],
    tech: ['angular', 'typescript', 'angular-material', 'ssr', 'firebase', 'google-cloud', 'google-maps', 'gemini', 'google-analytics', 'seo', 'figma'],
    images: ['terraz_lasvpf', 'terraz-2_czntaq', 'terraz-3_olkolq', 'terraz-4_n40bka', 'terraz-5_o1e34o'],
    links: {
      site: 'https://terraz.com.ar/',
      repo: 'https://github.com/KerpsMaximiliano/terraz-17',
    },
  },
  {
    slug: 'cpau-usuario',
    title: { es: 'CPAU · Portal institucional', en: 'CPAU · Institutional portal' },
    client: 'Consejo Profesional de Arquitectura y Urbanismo',
    experienceId: 'freelance',
    featured: true,
    start: '2023-08',
    end: '2024-01',
    industry: 'institutional',
    tagline: { es: 'Portal de noticias y servicios', en: 'News and services portal' },
    summary: {
      es: 'Plataforma institucional con noticias, eventos, servicios y documentación para la comunidad de arquitectura y urbanismo.',
      en: 'Institutional platform with news, events, services and documentation for the architecture and urban planning community.',
    },
    objective: {
      es: 'Centralizar la información del Consejo y mejorar la comunicación con sus matriculados.',
      en: 'Centralize the Council’s information and improve communication with its members.',
    },
    role: {
      es: 'Frontend: rendimiento, accesibilidad y adaptación a dispositivos.',
      en: 'Frontend: performance, accessibility and device adaptation.',
    },
    contributions: [
      {
        es: '**Mejoras en el motor de búsqueda** y en la carga del carrusel y la publicidad.',
        en: '**Search engine improvements** and faster loading of the carousel and ads.',
      },
      {
        es: '**Diseño adaptable** y consistente en teléfonos, tabletas y escritorio.',
        en: '**Consistent responsive layout** across phones, tablets and desktop.',
      },
      {
        es: '**Mejoras de SEO y accesibilidad**.',
        en: '**SEO and accessibility improvements**.',
      },
    ],
    tech: ['angular', 'typescript', 'rxjs', 'angular-material', 'bootstrap', 'recaptcha', 'qr', 'seo', 'accessibility'],
    images: ['cpau-institucional_kexd4v', 'cpau-institucional-2_lnknbl', 'cpau-institucional-3_uzbwgy', 'cpau-institucional-4_ui8jv6', 'cpau-institucional-5_opijng', 'cpau-institucional-6_ukxex0'],
    links: {
      site: 'https://www.cpau.org/',
      repo: 'https://github.com/KerpsMaximiliano/cpau-user/tree/fix/profile',
    },
  },
  {
    slug: 'miinsys-administrador',
    title: { es: 'Miinsys · Administración', en: 'Miinsys · Admin panel' },
    client: 'Miinsys',
    experienceId: 'freelance',
    featured: true,
    start: '2023-06',
    end: '2024-01',
    industry: 'hr-safety',
    tagline: { es: 'Seguridad e higiene y control de personal', en: 'Workplace safety and staff control' },
    summary: {
      es: 'PWA de administración para la gestión de seguridad e higiene y el control de empleados.',
      en: 'Admin PWA for workplace health and safety management and staff control.',
    },
    objective: {
      es: 'Digitalizar la supervisión del personal con geolocalización, carga masiva de datos y gestión de roles.',
      en: 'Digitize staff supervision with geolocation, bulk data upload and role management.',
    },
    role: { es: 'Desarrollador frontend con Angular.', en: 'Angular frontend developer.' },
    contributions: [
      {
        es: '**Integración de Google Maps** para geolocalización.',
        en: '**Google Maps integration** for geolocation.',
      },
      { es: '**Herramienta de firma digital**.', en: '**Digital signature tool**.' },
      {
        es: '**Corrección y optimización** del código existente de la PWA.',
        en: '**Fixed and optimized** the existing PWA code.',
      },
    ],
    tech: ['angular', 'typescript', 'rxjs', 'angular-material', 'jwt', 'chartjs', 'pdf', 'google-maps', 'digital-signature', 'pwa'],
    images: ['miinsys-admin_jkwgnl', 'miinsys-admin-2_ssqpqb', 'miinsys-admin-3_u2eso3', 'miinsys-admin-4_d4jezg', 'miinsys-admin-5_o1pw5e', 'miinsys-admin-6_andhy7'],
    links: { repo: 'https://github.com/KerpsMaximiliano/miinsys-admin/tree/develop' },
  },
  {
    slug: 'fashionar',
    title: 'FashionAR',
    client: 'FashionAR',
    experienceId: 'freelance',
    featured: true,
    start: '2023-11',
    end: '2024-02',
    industry: 'fashion',
    tagline: { es: 'Asesoría de imagen con IA', en: 'AI image consulting' },
    summary: {
      es: 'Asesor de imagen digital que recomienda combinaciones de ropa para cada ocasión a partir de un análisis de estilo personal.',
      en: 'Digital image consultant that recommends outfits for each occasion based on a personal style analysis.',
    },
    objective: {
      es: 'Resolver los problemas de rendimiento y experiencia de usuario causados por un tiempo de carga excesivo.',
      en: 'Fix the performance and user experience problems caused by excessive load times.',
    },
    role: {
      es: 'Rediseño y optimización del frontend.',
      en: 'Frontend redesign and optimization.',
    },
    contributions: [
      {
        es: '**Optimización** de código, imágenes y estrategias de carga.',
        en: '**Code, image and loading strategy optimization**.',
      },
      {
        es: '**Rediseño de la interfaz** con Angular Material, con foco en accesibilidad.',
        en: '**Interface redesign** with Angular Material, focused on accessibility.',
      },
      {
        es: '**Rutas dinámicas y precarga** de componentes; autenticación JWT.',
        en: '**Dynamic routes and component preloading**; JWT authentication.',
      },
    ],
    tech: ['angular', 'typescript', 'rxjs', 'angular-material', 'bootstrap', 'ssr', 'jwt', 'gemini', 'leaflet', 'seo', 'accessibility'],
    images: ['fashionar_ct3kyp', 'fashionar-2_vbh26f', 'fashionar-3_uhgybh', 'fashionar-4_czq5sk', 'fashionar-5_gv28hp', 'fashionar-6_q7gxsc'],
    links: { site: 'https://fashionar.com.ar/' },
  },
  {
    slug: 'cpau-revistas',
    title: { es: 'CPAU · Revistas', en: 'CPAU · Magazines' },
    client: 'Consejo Profesional de Arquitectura y Urbanismo',
    experienceId: 'freelance',
    featured: false,
    start: '2023-08',
    end: '2024-01',
    industry: 'institutional',
    versions: { angular: '12' },
    tagline: { es: 'Archivo histórico de revistas', en: 'Historical magazine archive' },
    summary: {
      es: 'Aplicación que aloja el archivo histórico de revistas del Consejo: décadas de arquitectura, urbanismo y cultura argentina.',
      en: 'App hosting the Council’s historical magazine archive: decades of Argentine architecture, urban planning and culture.',
    },
    objective: {
      es: 'Dar acceso público y gratuito al acervo documental y preservarlo.',
      en: 'Provide free public access to the archive and preserve it.',
    },
    role: { es: 'Frontend: experiencia de lectura.', en: 'Frontend: reading experience.' },
    contributions: [
      { es: '**Mejoras visuales** en la interfaz de lectura.', en: '**Visual improvements** to the reading interface.' },
      { es: '**Animaciones más fluidas**.', en: '**Smoother animations**.' },
      {
        es: '**Representación de imágenes** que simula la lectura de un libro físico.',
        en: '**Image rendering** that mimics reading a printed book.',
      },
    ],
    tech: ['angular', 'typescript', 'rxjs', 'angular-material', 'bootstrap'],
    images: ['cpau-revistas_tha7zo', 'cpau-revistas-2_giezdp', 'cpau-revistas-3_wqr4te', 'cpau-revistas-4_iaitag', 'cpau-revistas-5_gnyito', 'cpau-revistas-6_ujztr2'],
    links: {
      site: 'https://www.revistanotas.org/',
      repo: 'https://github.com/KerpsMaximiliano/cpau-journals',
    },
  },
  {
    slug: 'cpau-administrador',
    title: { es: 'CPAU · Administración', en: 'CPAU · Admin panel' },
    client: 'Consejo Profesional de Arquitectura y Urbanismo',
    experienceId: 'freelance',
    featured: false,
    start: '2023-08',
    end: '2024-01',
    industry: 'institutional',
    versions: { angular: '13' },
    tagline: { es: 'Panel de gestión de contenidos', en: 'Content management panel' },
    summary: {
      es: 'Panel interno para gestionar usuarios, contenidos y recursos del sitio institucional.',
      en: 'Internal panel to manage users, content and resources of the institutional site.',
    },
    objective: {
      es: 'Centralizar la administración y simplificar la actualización de información para los matriculados.',
      en: 'Centralize administration and make it easier to keep member information up to date.',
    },
    role: { es: 'Frontend: corrección de errores y mejoras.', en: 'Frontend: bug fixing and improvements.' },
    contributions: [
      {
        es: '**Corrección de la subida y descarga** de PDF e imágenes.',
        en: '**Fixed PDF and image upload** and download.',
      },
      {
        es: '**Revisión de formularios clave**: matriculación, creación de cuentas y autenticación.',
        en: '**Reviewed key forms**: membership registration, account creation and authentication.',
      },
    ],
    tech: ['angular', 'typescript', 'ngrx', 'rxjs', 'angular-material', 'bootstrap', 'chartjs', 'tinymce', 'jwt', 'sass', 'pwa'],
    images: ['cpau-admin_sdoqd4', 'cpau-admin-1_s7nqi5', 'cpau-admin-2_ctaoh0', 'cpau-admin-3_xqz6of', 'cpau-admin-4_ftg0qi', 'cpau-admin-5_ktrucb'],
    links: { repo: 'https://github.com/KerpsMaximiliano/cpau-admin/tree/feature/analytics' },
  },
  {
    slug: 'miinsys-usuario',
    title: { es: 'Miinsys · App de empleados', en: 'Miinsys · Employee app' },
    client: 'Miinsys',
    experienceId: 'freelance',
    featured: false,
    start: '2023-06',
    end: '2024-01',
    industry: 'hr-safety',
    versions: { angular: '14' },
    tagline: { es: 'App móvil de asistencia y seguridad', en: 'Attendance and safety mobile app' },
    summary: {
      es: 'App para que los empleados completen encuestas, firmen digitalmente, registren asistencia con geolocalización y tomen fotos para el control de acceso.',
      en: 'App where employees fill in surveys, sign digitally, clock in with geolocation and take photos for access control.',
    },
    objective: {
      es: 'Facilitar la participación del personal en seguridad e higiene y agilizar el control de asistencia.',
      en: 'Make it easy for staff to take part in health and safety processes and speed up attendance control.',
    },
    role: { es: 'Desarrollador frontend con Angular.', en: 'Angular frontend developer.' },
    contributions: [
      {
        es: '**Firma digital y captura de fotografías** para control de acceso.',
        en: '**Digital signature and photo capture** for access control.',
      },
      {
        es: '**Compatibilidad** y visualización correcta en distintos dispositivos móviles.',
        en: '**Compatibility** and correct rendering across mobile devices.',
      },
      { es: '**Trabajo conjunto** con el equipo de diseño.', en: '**Close work** with the design team.' },
    ],
    tech: ['angular', 'typescript', 'rxjs', 'angular-material', 'echarts', 'pdf', 'google-maps', 'digital-signature', 'pwa'],
    images: ['miinsys-user_cfkikg', 'miinsys-user-2_hcpsjf'],
    links: { repo: 'https://github.com/KerpsMaximiliano/miinsys-user/tree/develop' },
  },
  {
    slug: 'sofrecom',
    title: 'Sofrecom',
    client: 'Sofrecom',
    experienceId: 'freelance',
    featured: false,
    start: '2023-07',
    end: '2023-10',
    industry: 'telecom',
    versions: { angular: '17' },
    tagline: { es: 'Gestión de recursos internos', en: 'Internal resource management' },
    summary: {
      es: 'Aplicación web interna que centraliza información y tareas clave para los empleados.',
      en: 'Internal web app that centralizes key information and tasks for employees.',
    },
    objective: {
      es: 'Mejorar la estabilidad de la aplicación y sumar funcionalidades.',
      en: 'Improve the app’s stability and add features.',
    },
    role: { es: 'Desarrollador Angular.', en: 'Angular developer.' },
    contributions: [
      { es: '**Corrección de errores críticos** reportados.', en: '**Fixed reported critical bugs**.' },
      {
        es: '**Dos componentes y cuatro funcionalidades** nuevas.',
        en: '**Two new components and four new features**.',
      },
      {
        es: '**Sincronización de datos** consistente entre zonas horarias.',
        en: '**Consistent data synchronization** across time zones.',
      },
    ],
    tech: ['angular', 'typescript', 'rxjs', 'bootstrap', 'chartjs', 'sass', 'pdf', 'jquery', 'i18n'],
    images: ['sofrecom_aefo9k', 'sofrecom-1_h1wfdx', 'sofrecom-2_p8qoc8', 'sofrecom-3_cowakl', 'sofrecom-4_favvv7', 'sofrecom-5_yvh3ua'],
    links: {
      site: 'https://www.sofrecom.com/en',
      repo: 'https://github.com/KerpsMaximiliano/sofrecom',
    },
  },
  {
    slug: 'ams',
    title: 'AMS · Sancor Salud',
    client: 'Sancor Salud',
    experienceId: 'i2t',
    featured: false,
    start: '2022-10',
    end: '2023-09',
    industry: 'health',
    versions: { angular: '15' },
    tagline: { es: 'Gestión de productos y recursos', en: 'Product and resource management' },
    summary: {
      es: 'Módulo de la aplicación interna de Sancor Salud para administrar recursos, productos y datos de usuarios.',
      en: 'Module of Sancor Salud’s internal app to manage resources, products and user data.',
    },
    objective: {
      es: 'Centralizar la gestión en un solo módulo integrado con la aplicación principal.',
      en: 'Centralize management in a single module integrated with the main application.',
    },
    role: {
      es: 'Empecé como desarrollador Angular y pasé a liderar el equipo de frontend, junto a análisis funcional y backend.',
      en: 'Started as an Angular developer and went on to lead the frontend team, working with business analysts and backend.',
    },
    contributions: [
      {
        es: '**Funcionalidades principales** del módulo y su integración con la aplicación.',
        en: '**Core module features** and their integration with the application.',
      },
      {
        es: '**Interfaces de administración** claras y eficientes.',
        en: '**Clear, efficient admin interfaces**.',
      },
    ],
    tech: ['angular', 'typescript', 'rxjs', 'angular-material', 'gitlab'],
    images: ['ams_mcisgy', 'ams-2_byowbm', 'ams-3_rrauhd', 'ams-4_bqz0f2', 'ams-5_vb2nvs', 'ams-6_xellsm'],
    links: { repo: 'https://github.com/KerpsMaximiliano/ams/tree/develop' },
  },
];
