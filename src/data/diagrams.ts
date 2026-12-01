import { L, type Localized } from '../i18n/types';

/**
 * Interactive architecture diagrams, keyed by project slug. High level and
 * verifiable only: every node comes from cv.json, the project data or the
 * repositories' manifests. Generic component names: no hosts, no repository
 * names, no people.
 */
export type NodeKind = 'new' | 'legacy' | 'data' | 'ext' | 'infra';

export interface DiagramNode {
  id: string;
  name: Localized;
  tech: string | Localized;
  kind: NodeKind;
  /** The decision behind the component, shown when it is selected. */
  why: Localized;
}

export interface Diagram {
  caption: Localized;
  /** Rows from top to bottom, joined by arrows. */
  tiers: Array<{ title: Localized; nodes: DiagramNode[] }>;
  /** Optional column beside the tiers (integrations, history…). */
  side?: { title: Localized; nodes: DiagramNode[] };
  /** Optional platform that contains everything, drawn as the frame label. */
  frame?: DiagramNode;
  /** Node shown in the detail panel on load. */
  initial: string;
  /** Legend label per kind; only kinds present in the diagram are listed. */
  legend: Partial<Record<NodeKind, Localized>>;
}

const muvin: Diagram = {
  caption: L(
    'Arquitectura de MUVIN: selecciona un componente para ver la decisión detrás',
    'MUVIN architecture: select a component to see the decision behind it',
  ),
  initial: 'gateway',
  legend: {
    new: L('Arquitectura nueva', 'New architecture'),
    legacy: L('Sistema heredado en convivencia', 'Legacy running alongside'),
    data: L('Datos', 'Data'),
    ext: L('Externo', 'External'),
  },
  tiers: [
    {
      title: L('Clientes', 'Clients'),
      nodes: [
        {
          id: 'web',
          name: L('Aplicaciones web', 'Web apps'),
          tech: 'Angular 22',
          kind: 'new',
          why: L(
            'Las aplicaciones nuevas se construyen en Angular 22 y conviven con los paneles heredados: la migración avanza por dominio, sin cortar la operación.',
            'New apps are built on Angular 22 and run alongside the legacy panels: the migration moves domain by domain without stopping operations.',
          ),
        },
        {
          id: 'unloading',
          name: L('App de descargas', 'Unloading app'),
          tech: 'Angular · Ionic · Nx',
          kind: 'new',
          why: L(
            'Monorepo Nx con Angular e Ionic: una sola base de código para la web y los dispositivos móviles de la operación de descarga.',
            'Nx monorepo with Angular and Ionic: one codebase for the web and the mobile devices used in unloading operations.',
          ),
        },
        {
          id: 'panels',
          name: L('Paneles heredados', 'Legacy panels'),
          tech: 'Angular 4/6',
          kind: 'legacy',
          why: L(
            'Siguen en producción mientras sus funciones pasan a la nueva arquitectura. Nada se reescribe de golpe: se reemplaza por partes, con el sistema funcionando.',
            'They stay in production while their features move to the new architecture. Nothing is rewritten at once: it is replaced piece by piece, with the system running.',
          ),
        },
      ],
    },
    {
      title: L('Entrada', 'Entry'),
      nodes: [
        {
          id: 'gateway',
          name: L('API Gateway', 'API Gateway'),
          tech: 'NestJS 11 · Swagger',
          kind: 'new',
          why: L(
            'Un único punto de entrada para las aplicaciones, con su contrato documentado en Swagger. Desacopla a los clientes de los servicios internos, que pueden cambiar o migrarse sin romperlos.',
            'A single entry point for the apps, with its contract documented in Swagger. It decouples clients from internal services, which can change or be migrated without breaking them.',
          ),
        },
        {
          id: 'legacy-apis',
          name: L('APIs heredadas e integración', 'Legacy and integration APIs'),
          tech: 'Yii2 · PHP',
          kind: 'legacy',
          why: L(
            'Se mantienen para terceros y procesos existentes. Las consultas recurrentes y pesadas de terceros se resuelven contra una réplica de solo lectura.',
            'They stay in place for third parties and existing processes. Heavy recurring third-party queries run against a read-only replica.',
          ),
        },
      ],
    },
    {
      title: L('Servicios', 'Services'),
      nodes: [
        {
          id: 'commercial',
          name: L('Servicio comercial', 'Commercial service'),
          tech: 'NestJS · Prisma',
          kind: 'new',
          why: L(
            'La validación comercial y de contratos vive en su propio servicio, con su propio esquema de datos: cambia sin arrastrar al resto.',
            'Commercial and contract validation lives in its own service, with its own data schema: it can change without dragging the rest along.',
          ),
        },
        {
          id: 'rbac',
          name: L('Roles y permisos (RBAC)', 'Roles and permissions (RBAC)'),
          tech: 'Yii2',
          kind: 'legacy',
          why: L(
            'Roles y permisos centralizados en un servicio compartido, para que cada aplicación no reimplemente la autorización a su manera.',
            'Roles and permissions centralized in a shared service, so no app reimplements authorization its own way.',
          ),
        },
        {
          id: 'worker',
          name: L('Procesos en segundo plano', 'Background worker'),
          tech: 'NestJS · Redis · Bull',
          kind: 'new',
          why: L(
            'El trabajo pesado (correos, adjuntos y documentos) sale del camino de cada petición: se encola y lo procesa un servicio aparte, así un pico de carga no frena a la API.',
            'Heavy work (emails, attachments and documents) leaves the request path: it is queued and processed by a separate service, so a load spike does not slow down the API.',
          ),
        },
      ],
    },
    {
      title: L('Datos', 'Data'),
      nodes: [
        {
          id: 'schemas',
          name: L('Esquemas por dominio', 'Per-domain schemas'),
          tech: 'MySQL · Prisma',
          kind: 'data',
          why: L(
            'Un esquema de Prisma por dominio (autenticación, descargas, integraciones, panel y seguimiento): límites claros entre áreas del negocio.',
            'One Prisma schema per domain (authentication, unloading, integrations, panel and tracking): clear boundaries between business areas.',
          ),
        },
        {
          id: 'replica',
          name: L('Réplica de solo lectura', 'Read-only replica'),
          tech: 'MySQL',
          kind: 'data',
          why: L(
            'Las consultas pesadas y recurrentes van a una réplica parcial, sin cargar la base transaccional que usa la operación diaria.',
            'Heavy recurring queries go to a partial replica, without loading the transactional database used by daily operations.',
          ),
        },
        {
          id: 'queues',
          name: L('Colas de trabajo', 'Job queues'),
          tech: 'Redis',
          kind: 'data',
          why: L(
            'Redis respalda las colas de los procesos en segundo plano, separado del almacenamiento transaccional.',
            'Redis backs the background job queues, separate from transactional storage.',
          ),
        },
      ],
    },
  ],
  side: {
    title: L('Integraciones', 'Integrations'),
    nodes: [
      {
        id: 'email',
        name: L('Correo entrante', 'Inbound email'),
        tech: 'Gmail API · Pub/Sub',
        kind: 'ext',
        why: L(
          'Los correos llegan por notificaciones de Google Pub/Sub; los procesos en segundo plano extraen los adjuntos (CSV, XLSX, PDF e imágenes) y los procesan de forma automática.',
          'Emails arrive through Google Pub/Sub notifications; background jobs extract the attachments (CSV, XLSX, PDF and images) and process them automatically.',
        ),
      },
      {
        id: 'agencies',
        name: L('Organismos y ERPs', 'Agencies and ERPs'),
        tech: 'ARCA · STOP · ERPs',
        kind: 'ext',
        why: L(
          'Integraciones con organismos (ARCA y STOP) y con los ERPs Algoritmo y Rojosoft.',
          'Integrations with agencies (ARCA and STOP) and with the Algoritmo and Rojosoft ERPs.',
        ),
      },
    ],
  },
  frame: {
    id: 'platform',
    name: L('Plataforma', 'Platform'),
    tech: 'Docker Swarm · GitHub Actions · GitLab',
    kind: 'infra',
    why: L(
      'Todo corre en contenedores Docker orquestados con Docker Swarm, en tres entornos (desarrollo, certificación y producción), con integración y despliegue continuos en GitHub Actions sincronizados con GitLab.',
      'Everything runs in Docker containers orchestrated with Docker Swarm, across three environments (development, staging and production), with CI/CD on GitHub Actions synced with GitLab.',
    ),
  },
};

/** Source: cv.json (Travelier bullets) and the project data. */
const travelier: Diagram = {
  caption: L(
    'Arquitectura frontend de Travelier: selecciona un componente para ver la decisión detrás',
    'Travelier frontend architecture: select a component to see the decision behind it',
  ),
  initial: 'features',
  legend: {
    new: L('Arquitectura nueva', 'New architecture'),
    legacy: L('Punto de partida', 'Starting point'),
  },
  tiers: [
    {
      title: L('Aplicaciones', 'Apps'),
      nodes: [
        {
          id: 'backoffice',
          name: L('Panel de gestión', 'Back office'),
          tech: 'PWA',
          kind: 'new',
          why: L(
            'El panel de gestión para operadores se publica como PWA: se instala y funciona sin conexión gracias a los service workers.',
            'The operators’ back office ships as a PWA: it installs and works offline thanks to service workers.',
          ),
        },
        {
          id: 'sales',
          name: L('Web de ventas', 'Sales website'),
          tech: L('Diseño adaptable', 'Responsive'),
          kind: 'new',
          why: L(
            'La web de reserva y venta de pasajes de colectivo y tren se adapta a cualquier pantalla.',
            'The bus and train booking and ticketing site adapts to any screen.',
          ),
        },
        {
          id: 'mobile',
          name: L('App móvil', 'Mobile app'),
          tech: 'Ionic · Capacitor',
          kind: 'new',
          why: L(
            'App para iOS y Android con Ionic y Capacitor, parte de la misma arquitectura por módulos.',
            'iOS and Android app with Ionic and Capacitor, part of the same modular architecture.',
          ),
        },
      ],
    },
    {
      title: L('Base común', 'Shared foundation'),
      nodes: [
        {
          id: 'features',
          name: L('Módulos por funcionalidad', 'Feature modules'),
          tech: L('Angular 19 · standalone · carga diferida', 'Angular 19 · standalone · lazy loading'),
          kind: 'new',
          why: L(
            'El código se organiza por funcionalidad, con componentes standalone y carga diferida: compilaciones y cargas más rápidas y una aplicación más liviana.',
            'Code is organized by feature, with standalone components and lazy loading: faster builds and loads and a smaller bundle.',
          ),
        },
        {
          id: 'uikit',
          name: L('Kit de componentes', 'UI kit'),
          tech: 'Angular Material · Material Design 3',
          kind: 'new',
          why: L(
            'Componentes reutilizables sobre Angular Material, basados en un sistema de diseño con Material Design 3 definido junto al equipo de diseño.',
            'Reusable components on Angular Material, based on a Material Design 3 design system defined with the design team.',
          ),
        },
      ],
    },
    {
      title: L('Servidor', 'Server'),
      nodes: [
        {
          id: 'backend',
          name: L('Backend', 'Backend'),
          tech: L('Arquitectura hexagonal', 'Hexagonal architecture'),
          kind: 'new',
          why: L(
            'Participé en la definición de la arquitectura del backend, con la adopción de arquitectura hexagonal.',
            'I took part in defining the backend architecture, adopting hexagonal architecture.',
          ),
        },
      ],
    },
  ],
  side: {
    title: L('Antes', 'Before'),
    nodes: [
      {
        id: 'monolith',
        name: L('Frontend monolítico', 'Monolithic frontend'),
        tech: 'Angular 12',
        kind: 'legacy',
        why: L(
          'Una sola aplicación concentraba todo el frontend. Se separó en módulos por funcionalidad y tres aplicaciones, y se migró de Angular 12 a 19.',
          'A single app held the whole frontend. It was split into feature modules and three apps, and migrated from Angular 12 to 19.',
        ),
      },
    ],
  },
};

/** Source: cv.json (Kanddys bullets) and the project data. */
const laia: Diagram = {
  caption: L(
    'Arquitectura de LaIA: selecciona un componente para ver la decisión detrás',
    'LaIA architecture: select a component to see the decision behind it',
  ),
  initial: 'bff',
  legend: {
    new: L('Plataforma', 'Platform'),
    ext: L('Servicio externo', 'External service'),
  },
  tiers: [
    {
      title: L('Clientes', 'Clients'),
      nodes: [
        {
          id: 'web',
          name: L('Aplicación web', 'Web app'),
          tech: 'Angular · PWA · i18n',
          kind: 'new',
          why: L(
            'Publicada como PWA con internacionalización, para productores de Estados Unidos y República Dominicana. Carga diferida y optimización de imágenes: 15% menos de tiempo de carga inicial.',
            'Published as a PWA with internationalization, for growers in the United States and the Dominican Republic. Lazy loading and image optimization: 15% faster initial load.',
          ),
        },
        {
          id: 'mobile',
          name: L('App móvil', 'Mobile app'),
          tech: 'Capacitor',
          kind: 'new',
          why: L('La misma aplicación, publicada como app móvil con Capacitor.', 'The same application, published as a mobile app with Capacitor.'),
        },
      ],
    },
    {
      title: L('Backend', 'Backend'),
      nodes: [
        {
          id: 'bff',
          name: L('Seguimiento logístico', 'Logistics tracking'),
          tech: L('Patrón BFF', 'BFF pattern'),
          kind: 'new',
          why: L(
            'Módulo diseñado con el patrón Backend for Frontend para la recolección y el recorrido de repartidores y camiones.',
            'Module designed with the Backend for Frontend pattern for the pickup and routing of couriers and trucks.',
          ),
        },
        {
          id: 'api',
          name: L('Backend de la plataforma', 'Platform backend'),
          tech: 'NestJS',
          kind: 'new',
          why: L(
            'Desarrollo full-stack en Angular y NestJS, con las decisiones técnicas de la plataforma a mi cargo.',
            'Full-stack development in Angular and NestJS, owning the platform’s technical decisions.',
          ),
        },
      ],
    },
  ],
  side: {
    title: L('Servicios externos', 'External services'),
    nodes: [
      {
        id: 'maps',
        name: L('Mapas y recorridos', 'Maps and routes'),
        tech: 'Google Maps · Routes API',
        kind: 'ext',
        why: L(
          'Las APIs de Google Maps y Routes dan los mapas y los recorridos del módulo de seguimiento logístico.',
          'The Google Maps and Routes APIs provide the maps and routes for the logistics tracking module.',
        ),
      },
      {
        id: 'openai',
        name: L('Recomendaciones', 'Recommendations'),
        tech: 'OpenAI API',
        kind: 'ext',
        why: L('Recomendaciones de productos con IA generativa.', 'Product recommendations with generative AI.'),
      },
    ],
  },
};

export const diagrams: Readonly<Record<string, Diagram>> = { muvin, travelier, laia };

export const diagramFor = (slug: string): Diagram | undefined => diagrams[slug];
