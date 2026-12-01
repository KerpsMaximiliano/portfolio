import { L, type Localized } from '../i18n/types';

/**
 * The category of a registry entry, so counts never mix a language with a
 * library. Besides technologies, the registry holds architecture patterns,
 * engineering practices and management practices, so a role can list how it
 * was built and run, not only what it was built with. The order of
 * `techKinds` is the display order on the technologies page.
 */
export type TechKind =
  | 'language'
  | 'framework'
  | 'library'
  | 'runtime'
  | 'data'
  | 'infra'
  | 'integration'
  | 'testing'
  | 'architecture'
  | 'practice'
  | 'management'
  | 'ai'
  | 'tool';

export interface TechCategory {
  id: TechKind;
  label: Localized;
  /** URL segment per language: /tecnologias/<es>/, /en/technologies/<en>/. */
  slug: Localized;
  /** Link to the category page ("Ver lenguajes"). */
  cta: Localized;
  /** One sentence for the category page. */
  intro: Localized;
}

/**
 * Visibility tier, from an employer-demand study of 32 job postings:
 * - A: featured (listed first and emphasized; leads the home stack).
 * - B: shown (cards and pages, after tier A).
 * - C: detail only (no card and no page; only in a project's "Other tools").
 */
export type TechTier = 'A' | 'B' | 'C';

/**
 * Where the knowledge comes from. "study": education, certified courses and
 * personal projects, with no professional use yet. Such entries never appear
 * in a project or role (checked at build), in counts, on home or on project
 * and company pages: only in the technologies page's own final section and in
 * the search index, labeled as studied.
 */
export type Evidence = 'professional' | 'study';

export interface Tech {
  id: string;
  /** Defaults to "professional". */
  evidence?: Evidence;
  /** Study entries: where it was learned (old portfolio, courses, personal projects). */
  learned?: Localized;
  /** Display name. Localized only for practices that translate (e.g. "Microservicios"). */
  name: string | Localized;
  kind: TechKind;
  tier: TechTier;
  /** One factual line about what it is (no final period). */
  summary: Localized;
  /** Simple Icons slug. Missing icons fall back to a monogram. */
  icon?: string;
}

export const techKinds: readonly TechCategory[] = [
  {
    id: 'language',
    label: L('Lenguajes', 'Languages'),
    slug: L('lenguajes', 'languages'),
    cta: L('Ver lenguajes', 'See languages'),
    intro: L('Lenguajes de programación, de marcado y de estilos con los que escribo código.', 'Programming, markup and style languages I write code in.'),
  },
  {
    id: 'framework',
    label: L('Frameworks', 'Frameworks'),
    slug: L('frameworks', 'frameworks'),
    cta: L('Ver frameworks', 'See frameworks'),
    intro: L('Frameworks de frontend y backend de mis aplicaciones.', 'Frontend and backend frameworks behind my applications.'),
  },
  {
    id: 'library',
    label: L('Librerías', 'Libraries'),
    slug: L('librerias', 'libraries'),
    cta: L('Ver librerías', 'See libraries'),
    intro: L('Librerías de interfaz, estado, datos, validación y documentos usadas en proyectos reales.', 'UI, state, data, validation and document libraries used on real projects.'),
  },
  {
    id: 'runtime',
    label: L('Entornos y plataformas', 'Runtimes and platforms'),
    slug: L('plataformas', 'platforms'),
    cta: L('Ver entornos y plataformas', 'See runtimes and platforms'),
    intro: L('Entornos de ejecución y plataformas sobre los que corren las aplicaciones.', 'Runtimes and platforms the applications run on.'),
  },
  {
    id: 'data',
    label: L('Bases de datos', 'Databases'),
    slug: L('bases-de-datos', 'databases'),
    cta: L('Ver bases de datos', 'See databases'),
    intro: L('Bases de datos relacionales, documentales y en memoria.', 'Relational, document and in-memory databases.'),
  },
  {
    id: 'infra',
    label: L('DevOps y cloud', 'DevOps and cloud'),
    slug: L('devops-y-cloud', 'devops-and-cloud'),
    cta: L('Ver DevOps y cloud', 'See DevOps and cloud'),
    intro: L('Contenedores, integración y despliegue continuos, nubes y servidores.', 'Containers, continuous integration and delivery, clouds and servers.'),
  },
  {
    id: 'integration',
    label: L('APIs e integraciones', 'APIs and integrations'),
    slug: L('integraciones', 'integrations'),
    cta: L('Ver APIs e integraciones', 'See APIs and integrations'),
    intro: L('Estilos de API y servicios externos con los que integré los sistemas.', 'API styles and external services I integrated systems with.'),
  },
  {
    id: 'testing',
    label: L('Pruebas', 'Testing'),
    slug: L('pruebas', 'testing'),
    cta: L('Ver pruebas', 'See testing'),
    intro: L('Herramientas de pruebas unitarias, de integración y de extremo a extremo.', 'Unit, integration and end-to-end testing tools.'),
  },
  {
    id: 'architecture',
    label: L('Arquitectura', 'Architecture'),
    slug: L('arquitectura', 'architecture'),
    cta: L('Ver arquitectura', 'See architecture'),
    intro: L('Patrones de arquitectura aplicados en el diseño de las plataformas.', 'Architecture patterns applied when designing the platforms.'),
  },
  {
    id: 'practice',
    label: L('Prácticas', 'Practices'),
    slug: L('practicas', 'practices'),
    cta: L('Ver prácticas', 'See practices'),
    intro: L('Prácticas de ingeniería y de calidad que atraviesan los proyectos.', 'Engineering and quality practices that run across the projects.'),
  },
  {
    id: 'management',
    label: L('Gestión', 'Management'),
    slug: L('gestion', 'management'),
    cta: L('Ver gestión', 'See management'),
    intro: L('Liderazgo y gestión de equipos, del servicio y de la relación con clientes.', 'Leadership and management of teams, the service and client relationships.'),
  },
  {
    id: 'ai',
    label: L('Inteligencia artificial', 'Artificial intelligence'),
    slug: L('ia', 'ai'),
    cta: L('Ver inteligencia artificial', 'See artificial intelligence'),
    intro: L('Asistentes de programación y modelos de IA integrados en productos.', 'Coding assistants and AI models built into products.'),
  },
  {
    id: 'tool',
    label: L('Herramientas', 'Tools'),
    slug: L('herramientas', 'tools'),
    cta: L('Ver herramientas', 'See tools'),
    intro: L('Herramientas de compilación, calidad de código, diseño y organización del trabajo.', 'Build, code quality, design and work management tools.'),
  },
];

export const techKindById: ReadonlyMap<TechKind, TechCategory> = new Map(techKinds.map((k) => [k.id, k]));

const list: Tech[] = [
  // Languages
  { id: 'typescript', name: 'TypeScript', kind: 'language', tier: 'A', icon: 'typescript', summary: L('JavaScript con tipos estáticos, base de todo el código Angular y NestJS', 'JavaScript with static types, the base of all Angular and NestJS code') },
  { id: 'javascript', name: 'JavaScript', kind: 'language', tier: 'B', icon: 'javascript', summary: L('El lenguaje de la web, en el navegador y en Node.js', 'The language of the web, in the browser and on Node.js') },
  { id: 'php', name: 'PHP', kind: 'language', tier: 'B', icon: 'php', summary: L('Lenguaje de servidor de las APIs heredadas en Yii2 que mantengo, y de Drupal', 'Server language of the legacy Yii2 APIs I maintain, and of Drupal') },
  { id: 'java', name: 'Java', kind: 'language', tier: 'C', evidence: 'study', learned: L('Cursos certificados', 'Certified courses'), summary: L('Lenguaje orientado a objetos para backends empresariales y para enseñar programación', 'Object-oriented language for enterprise backends and for teaching programming') },
  { id: 'sql', name: 'SQL', kind: 'language', tier: 'B', summary: L('Consultas y modelado de datos en bases relacionales', 'Queries and data modeling on relational databases') },
  { id: 'html', name: 'HTML', kind: 'language', tier: 'B', icon: 'html5', summary: L('Marcado semántico y accesible de las interfaces', 'Semantic, accessible markup for user interfaces') },
  { id: 'css', name: 'CSS', kind: 'language', tier: 'B', icon: 'css', summary: L('Estilos, diseño adaptable y animaciones', 'Styles, responsive layout and animations') },
  { id: 'sass', name: 'Sass', kind: 'language', tier: 'B', icon: 'sass', summary: L('Preprocesador de CSS con variables, anidamiento y mixins', 'CSS preprocessor with variables, nesting and mixins') },

  // Frameworks
  { id: 'angular', name: 'Angular', kind: 'framework', tier: 'A', icon: 'angular', summary: L('Framework de frontend de Google, de la versión 4 a la 22, con componentes standalone y carga diferida', 'Google’s frontend framework, from version 4 to 22, with standalone components and lazy loading') },
  { id: 'nestjs', name: 'NestJS', kind: 'framework', tier: 'A', icon: 'nestjs', summary: L('Framework de Node.js para APIs y microservicios modulares', 'Node.js framework for modular APIs and microservices') },
  { id: 'ionic', name: 'Ionic', kind: 'framework', tier: 'B', icon: 'ionic', summary: L('Componentes de interfaz para apps móviles y web con una sola base de código', 'UI components for mobile and web apps from a single codebase') },
  { id: 'yii2', name: 'Yii2', kind: 'framework', tier: 'B', icon: 'yii', summary: L('Framework PHP de los sistemas heredados que mantengo e integro con la arquitectura nueva', 'PHP framework of the legacy systems I maintain and integrate with the new architecture') },
  { id: 'spring', name: 'Spring', kind: 'framework', tier: 'C', evidence: 'study', learned: L('Estudio y proyectos personales', 'Study and personal projects'), icon: 'spring', summary: L('Framework de Java para servicios y APIs empresariales', 'Java framework for enterprise services and APIs') },
  { id: 'symfony', name: 'Symfony', kind: 'framework', tier: 'C', evidence: 'study', learned: L('Estudio y proyectos personales', 'Study and personal projects'), icon: 'symfony', summary: L('Framework PHP con componentes reutilizables', 'PHP framework built from reusable components') },
  { id: 'drupal', name: 'Drupal', kind: 'framework', tier: 'B', icon: 'drupal', summary: L('Gestor de contenidos en PHP: migración de sitios institucionales de Drupal 7 a 9', 'PHP content management system: migrating institutional sites from Drupal 7 to 9') },

  // Libraries: UI, state and reactive programming
  { id: 'rxjs', name: 'RxJS', kind: 'library', tier: 'A', icon: 'reactivex', summary: L('Programación reactiva con observables, el núcleo asíncrono de Angular', 'Reactive programming with observables, Angular’s async core') },
  { id: 'ngrx', name: 'NgRx', kind: 'library', tier: 'A', icon: 'ngrx', summary: L('Estado global con el patrón Redux para Angular', 'Redux-style global state for Angular') },
  { id: 'ngxs', name: 'NGXS', kind: 'library', tier: 'C', summary: L('Gestión de estado para Angular con menos código repetitivo', 'State management for Angular with less boilerplate') },
  { id: 'angular-material', name: 'Angular Material', kind: 'library', tier: 'B', icon: 'materialdesign', summary: L('Componentes de Material Design para Angular', 'Material Design components for Angular') },
  { id: 'angular-cdk', name: 'Angular CDK', kind: 'library', tier: 'B', icon: 'angular', summary: L('Piezas base de Angular para componentes propios: overlays, foco y listas', 'Angular building blocks for custom components: overlays, focus and lists') },
  { id: 'ngx-translate', name: 'ngx-translate', kind: 'library', tier: 'C', summary: L('Traducciones en tiempo de ejecución para aplicaciones Angular', 'Runtime translations for Angular applications') },
  { id: 'kendo', name: 'Kendo UI for Angular', kind: 'library', tier: 'C', summary: L('Grillas, selectores de fecha y exportación a Excel para paneles de gestión', 'Grids, date pickers and Excel export for back-office panels') },
  { id: 'handsontable', name: 'Handsontable', kind: 'library', tier: 'C', summary: L('Grilla de datos editable con comportamiento de planilla de cálculo', 'Editable data grid that behaves like a spreadsheet') },
  { id: 'tailwind', name: 'Tailwind CSS', kind: 'library', tier: 'B', icon: 'tailwindcss', summary: L('Clases utilitarias de CSS para maquetar rápido y de forma consistente', 'Utility CSS classes for fast, consistent layouts') },
  { id: 'materialize', name: 'Materialize', kind: 'library', tier: 'C', evidence: 'study', learned: L('Curso certificado', 'Certified course'), summary: L('Framework CSS basado en Material Design', 'CSS framework based on Material Design') },
  { id: 'bootstrap', name: 'Bootstrap', kind: 'library', tier: 'C', icon: 'bootstrap', summary: L('Grilla y componentes CSS para interfaces adaptables', 'CSS grid and components for responsive interfaces') },
  { id: 'fuse', name: 'Fuse Theme', kind: 'library', tier: 'C', summary: L('Plantilla de administración sobre Angular Material', 'Admin template built on Angular Material') },
  { id: 'jquery', name: 'jQuery', kind: 'library', tier: 'C', icon: 'jquery', summary: L('Manipulación del DOM en aplicaciones heredadas', 'DOM manipulation in legacy applications') },

  // Libraries: charts, maps, editors and real time
  { id: 'chartjs', name: 'Chart.js', kind: 'library', tier: 'C', icon: 'chartdotjs', summary: L('Gráficos en canvas para tableros', 'Canvas charts for dashboards') },
  { id: 'apexcharts', name: 'ApexCharts', kind: 'library', tier: 'C', summary: L('Gráficos interactivos en SVG', 'Interactive SVG charts') },
  { id: 'echarts', name: 'ECharts', kind: 'library', tier: 'C', icon: 'apacheecharts', summary: L('Visualización de datos con gráficos avanzados', 'Data visualization with advanced charts') },
  { id: 'leaflet', name: 'Leaflet', kind: 'library', tier: 'C', icon: 'leaflet', summary: L('Mapas interactivos livianos', 'Lightweight interactive maps') },
  { id: 'tinymce', name: 'TinyMCE', kind: 'library', tier: 'C', summary: L('Editor de texto enriquecido para gestionar contenidos', 'Rich text editor for content management') },
  { id: 'quill', name: 'Quill', kind: 'library', tier: 'C', summary: L('Editor de texto enriquecido integrado en formularios Angular', 'Rich text editor embedded in Angular forms') },
  { id: 'socketio', name: 'Socket.IO', kind: 'library', tier: 'C', icon: 'socketdotio', summary: L('Comunicación en tiempo real sobre WebSockets', 'Real-time communication over WebSockets') },
  { id: 'apollo', name: 'Apollo', kind: 'library', tier: 'C', icon: 'apollographql', summary: L('Cliente GraphQL con caché para el frontend', 'GraphQL client with caching for the frontend') },

  // Libraries: backend, validation and data access
  { id: 'prisma', name: 'Prisma', kind: 'library', tier: 'B', icon: 'prisma', summary: L('ORM tipado para TypeScript, con un esquema por dominio', 'Typed TypeScript ORM, with one schema per domain') },
  { id: 'sequelize', name: 'Sequelize', kind: 'library', tier: 'C', icon: 'sequelize', summary: L('ORM de Node.js para bases relacionales', 'Node.js ORM for relational databases') },
  { id: 'bull', name: { es: 'Bull (colas de trabajo)', en: 'Bull (job queues)' }, kind: 'library', tier: 'B', summary: L('Colas de trabajos sobre Redis para procesos en segundo plano', 'Redis-backed job queues for background processing') },
  { id: 'ioredis', name: 'ioredis', kind: 'library', tier: 'C', icon: 'redis', summary: L('Cliente de Redis para Node.js', 'Redis client for Node.js') },
  { id: 'class-validator', name: 'class-validator', kind: 'library', tier: 'C', summary: L('Validación declarativa de datos de entrada con decoradores', 'Declarative input validation with decorators') },
  { id: 'class-transformer', name: 'class-transformer', kind: 'library', tier: 'C', summary: L('Conversión entre objetos planos e instancias de clases', 'Conversion between plain objects and class instances') },
  { id: 'joi', name: 'Joi', kind: 'library', tier: 'C', summary: L('Validación de esquemas, por ejemplo de la configuración al iniciar', 'Schema validation, for example of configuration at startup') },
  { id: 'zod', name: 'Zod', kind: 'library', tier: 'C', icon: 'zod', summary: L('Esquemas de validación con tipos de TypeScript inferidos', 'Validation schemas with inferred TypeScript types') },
  { id: 'axios', name: 'Axios', kind: 'library', tier: 'C', icon: 'axios', summary: L('Cliente HTTP para consumir servicios externos', 'HTTP client for calling external services') },
  { id: 'jwt', name: 'JWT', kind: 'library', tier: 'B', icon: 'jsonwebtokens', summary: L('Tokens firmados para autenticación sin estado', 'Signed tokens for stateless authentication') },
  { id: 'multer', name: 'Multer', kind: 'library', tier: 'C', summary: L('Recepción de archivos subidos en APIs de Node.js', 'File upload handling for Node.js APIs') },
  { id: 'piscina', name: 'Piscina', kind: 'library', tier: 'C', summary: L('Grupo de hilos de trabajo para tareas pesadas en Node.js', 'Worker thread pool for heavy tasks in Node.js') },
  { id: 'lodash', name: 'Lodash', kind: 'library', tier: 'C', icon: 'lodash', summary: L('Utilidades para colecciones, objetos y funciones', 'Utilities for collections, objects and functions') },
  { id: 'date-fns', name: 'date-fns', kind: 'library', tier: 'C', icon: 'datefns', summary: L('Funciones para operar con fechas', 'Functions for working with dates') },
  { id: 'moment', name: 'Moment.js', kind: 'library', tier: 'C', summary: L('Fechas y zonas horarias en las aplicaciones heredadas', 'Dates and time zones in the legacy apps') },
  { id: 'guzzle', name: 'Guzzle', kind: 'library', tier: 'C', summary: L('Cliente HTTP de PHP', 'PHP HTTP client') },

  // Libraries: documents
  { id: 'pdf', name: { es: 'Generación de PDF', en: 'PDF generation' }, kind: 'library', tier: 'C', summary: L('Documentos y reportes en PDF generados desde la aplicación', 'PDF documents and reports generated by the app') },
  { id: 'jspdf', name: 'jsPDF', kind: 'library', tier: 'C', summary: L('Generación de PDF en el navegador', 'PDF generation in the browser') },
  { id: 'mpdf', name: 'mPDF', kind: 'library', tier: 'C', summary: L('Generación de PDF desde HTML en PHP', 'PDF generation from HTML in PHP') },
  { id: 'excel', name: { es: 'Exportación a Excel', en: 'Excel export' }, kind: 'library', tier: 'C', summary: L('Planillas de cálculo generadas desde los datos del sistema', 'Spreadsheets generated from system data') },
  { id: 'exceljs', name: 'ExcelJS', kind: 'library', tier: 'C', summary: L('Lectura y escritura de planillas XLSX en Node.js', 'Reading and writing XLSX spreadsheets in Node.js') },
  { id: 'sheetjs', name: 'SheetJS', kind: 'library', tier: 'C', summary: L('Lectura y exportación de planillas en el navegador', 'Reading and exporting spreadsheets in the browser') },
  { id: 'phpspreadsheet', name: 'PhpSpreadsheet', kind: 'library', tier: 'C', summary: L('Lectura y escritura de planillas en PHP', 'Reading and writing spreadsheets in PHP') },

  // Runtimes and platforms
  { id: 'nodejs', name: 'Node.js', kind: 'runtime', tier: 'A', icon: 'nodedotjs', summary: L('Entorno de ejecución de JavaScript en el servidor', 'Server-side JavaScript runtime') },
  { id: 'capacitor', name: 'Capacitor', kind: 'runtime', tier: 'B', icon: 'capacitor', summary: L('Lleva una aplicación web a iOS y Android como app nativa', 'Ships a web app to iOS and Android as a native app') },
  { id: 'firebase', name: 'Firebase', kind: 'runtime', tier: 'C', icon: 'firebase', summary: L('Plataforma de Google con autenticación, base de datos y hosting', 'Google platform with authentication, database and hosting') },

  // Databases
  { id: 'mysql', name: 'MySQL', kind: 'data', tier: 'B', icon: 'mysql', summary: L('Base de datos relacional, con réplica de solo lectura para consultas pesadas', 'Relational database, with a read-only replica for heavy queries') },
  { id: 'postgresql', name: 'PostgreSQL', kind: 'data', tier: 'C', evidence: 'study', learned: L('Estudio autodidacta: videos, documentación y artículos', 'Self-study: videos, documentation and articles'), icon: 'postgresql', summary: L('Base de datos relacional de código abierto', 'Open-source relational database') },
  { id: 'mongodb', name: 'MongoDB', kind: 'data', tier: 'B', icon: 'mongodb', summary: L('Base de datos documental', 'Document database') },
  { id: 'redis', name: 'Redis', kind: 'data', tier: 'B', icon: 'redis', summary: L('Almacén en memoria para colas y caché', 'In-memory store for queues and caching') },

  // DevOps and cloud
  { id: 'docker', name: 'Docker', kind: 'infra', tier: 'A', icon: 'docker', summary: L('Contenedores para que cada servicio corra igual en todos los entornos', 'Containers so every service runs the same in every environment') },
  { id: 'docker-swarm', name: 'Docker Swarm', kind: 'infra', tier: 'B', icon: 'docker', summary: L('Orquestación de contenedores en varios entornos', 'Container orchestration across environments') },
  { id: 'github-actions', name: 'GitHub Actions', kind: 'infra', tier: 'A', icon: 'githubactions', summary: L('Integración y despliegue continuos', 'Continuous integration and delivery') },
  { id: 'gitlab', name: 'GitLab CI/CD', kind: 'infra', tier: 'B', icon: 'gitlab', summary: L('Repositorios y pipelines de integración y despliegue', 'Repositories and integration and delivery pipelines') },
  { id: 'azure', name: 'Azure', kind: 'infra', tier: 'A', summary: L('Nube de Microsoft para los entornos de desarrollo y QA', 'Microsoft cloud for the development and QA environments') },
  { id: 'aws', name: 'AWS', kind: 'infra', tier: 'A', summary: L('Nube de Amazon, origen de la migración a Azure', 'Amazon cloud, the source of the Azure migration') },
  { id: 'google-cloud', name: 'Google Cloud', kind: 'infra', tier: 'B', icon: 'googlecloud', summary: L('Nube de Google para servicios y APIs', 'Google cloud for services and APIs') },
  { id: 'nginx', name: 'Nginx', kind: 'infra', tier: 'B', icon: 'nginx', summary: L('Servidor web y proxy inverso', 'Web server and reverse proxy') },
  { id: 'apache', name: 'Apache', kind: 'infra', tier: 'C', icon: 'apache', summary: L('Servidor web para aplicaciones PHP', 'Web server for PHP applications') },
  { id: 'ci-cd', name: 'CI/CD', kind: 'infra', tier: 'A', summary: L('Cada cambio se compila, se prueba y se despliega de forma automática', 'Every change is built, tested and deployed automatically') },
  { id: 'cloud-migration', name: { es: 'Migración a la nube', en: 'Cloud migration' }, kind: 'infra', tier: 'B', summary: L('Mover entornos completos entre nubes sin cortar el trabajo del equipo', 'Moving whole environments between clouds without stopping the team') },
  { id: 'grafana', name: 'Grafana', kind: 'infra', tier: 'B', icon: 'grafana', summary: L('Tableros de métricas y monitoreo', 'Metrics and monitoring dashboards') },

  // APIs and integrations
  { id: 'rest', name: { es: 'API REST', en: 'REST APIs' }, kind: 'integration', tier: 'A', icon: 'openapiinitiative', summary: L('APIs HTTP orientadas a recursos', 'Resource-oriented HTTP APIs') },
  { id: 'graphql', name: 'GraphQL', kind: 'integration', tier: 'B', icon: 'graphql', summary: L('Lenguaje de consultas para APIs con un esquema tipado', 'Query language for APIs with a typed schema') },
  { id: 'swagger', name: 'Swagger / OpenAPI', kind: 'integration', tier: 'B', icon: 'swagger', summary: L('Contratos de API documentados y navegables', 'Documented, browsable API contracts') },
  { id: 'google-maps', name: L('Google Maps y Routes', 'Google Maps and Routes'), kind: 'integration', tier: 'C', icon: 'googlemaps', summary: L('Mapas, geolocalización y cálculo de recorridos', 'Maps, geolocation and route calculation') },
  { id: 'gmail-api', name: 'Gmail API', kind: 'integration', tier: 'C', icon: 'gmail', summary: L('Lectura automática de correos y sus adjuntos', 'Automated reading of emails and their attachments') },
  { id: 'pubsub', name: 'Google Pub/Sub', kind: 'integration', tier: 'B', icon: 'googlepubsub', summary: L('Mensajería por eventos para reaccionar a correos nuevos', 'Event messaging to react to new emails') },
  { id: 'erp', name: { es: 'ERPs', en: 'ERPs' }, kind: 'integration', tier: 'C', summary: L('Integración con sistemas de gestión empresarial de clientes', 'Integration with clients’ enterprise resource planning systems') },
  { id: 'arca', name: 'ARCA', kind: 'integration', tier: 'C', summary: L('Servicios web de la agencia tributaria argentina', 'Web services of the Argentine tax agency') },
  { id: 'recaptcha', name: 'reCAPTCHA', kind: 'integration', tier: 'C', summary: L('Protección de formularios contra bots', 'Form protection against bots') },
  { id: 'qr', name: { es: 'Códigos QR', en: 'QR codes' }, kind: 'integration', tier: 'C', summary: L('Generación y lectura de códigos QR', 'QR code generation and scanning') },
  { id: 'digital-signature', name: { es: 'Firma digital', en: 'Digital signature' }, kind: 'integration', tier: 'C', summary: L('Firma de documentos y formularios desde la aplicación', 'Signing documents and forms from the app') },
  { id: 'google-analytics', name: 'Google Analytics', kind: 'integration', tier: 'C', icon: 'googleanalytics', summary: L('Medición de visitas y comportamiento en sitios web', 'Measuring visits and behavior on websites') },

  // Testing
  { id: 'jasmine', name: 'Jasmine', kind: 'testing', tier: 'B', icon: 'jasmine', summary: L('Pruebas unitarias de componentes y servicios Angular', 'Unit tests for Angular components and services') },
  { id: 'karma', name: 'Karma', kind: 'testing', tier: 'B', summary: L('Ejecutor de pruebas en navegadores reales', 'Test runner on real browsers') },
  { id: 'jest', name: 'Jest', kind: 'testing', tier: 'B', icon: 'jest', summary: L('Pruebas unitarias rápidas para frontend y backend', 'Fast unit tests for frontend and backend') },
  { id: 'cypress', name: 'Cypress', kind: 'testing', tier: 'B', icon: 'cypress', summary: L('Pruebas de extremo a extremo en el navegador', 'End-to-end tests in the browser') },
  { id: 'playwright', name: 'Playwright', kind: 'testing', tier: 'B', summary: L('Pruebas de extremo a extremo en varios navegadores', 'End-to-end tests across browsers') },
  { id: 'supertest', name: 'Supertest', kind: 'testing', tier: 'C', summary: L('Pruebas de integración de APIs HTTP en Node.js', 'Integration tests for Node.js HTTP APIs') },
  { id: 'codeception', name: 'Codeception', kind: 'testing', tier: 'C', summary: L('Pruebas unitarias y funcionales para PHP y Yii2', 'Unit and functional tests for PHP and Yii2') },

  // Architecture
  { id: 'microservices', name: { es: 'Microservicios', en: 'Microservices' }, kind: 'architecture', tier: 'A', summary: L('Servicios pequeños e independientes, cada uno con su dominio', 'Small, independent services, each with its own domain') },
  { id: 'gateway', name: 'API Gateway', kind: 'architecture', tier: 'B', summary: L('Punto de entrada único que desacopla a los clientes de los servicios', 'Single entry point that decouples clients from services') },
  { id: 'bff', name: 'Backend for Frontend (BFF)', kind: 'architecture', tier: 'B', summary: L('Una capa de backend adaptada a cada interfaz', 'A backend layer tailored to each user interface') },
  { id: 'hexagonal', name: { es: 'Arquitectura hexagonal', en: 'Hexagonal architecture' }, kind: 'architecture', tier: 'A', summary: L('Dominio aislado de la infraestructura mediante puertos y adaptadores', 'Domain isolated from infrastructure through ports and adapters') },
  { id: 'feature-modules', name: { es: 'Módulos por funcionalidad', en: 'Feature modules' }, kind: 'architecture', tier: 'B', summary: L('Código organizado por funcionalidad y cargado bajo demanda', 'Code organized by feature and loaded on demand') },
  { id: 'module-federation', name: 'Module Federation', kind: 'architecture', tier: 'B', icon: 'webpack', summary: L('Aplicaciones frontend compuestas por partes que se despliegan por separado', 'Frontends composed of separately deployed parts') },
  { id: 'rbac', name: { es: 'Control de acceso (RBAC)', en: 'Access control (RBAC)' }, kind: 'architecture', tier: 'B', summary: L('Permisos por rol centralizados y compartidos entre aplicaciones', 'Role-based permissions, centralized and shared across apps') },
  { id: 'pwa', name: 'PWA', kind: 'architecture', tier: 'B', icon: 'pwa', summary: L('Aplicaciones web instalables y con funcionamiento sin conexión', 'Installable web apps that work offline') },
  { id: 'ssr', name: { es: 'Renderizado en servidor (SSR)', en: 'Server-side rendering (SSR)' }, kind: 'architecture', tier: 'B', summary: L('Páginas generadas en el servidor para carga rápida y SEO', 'Pages rendered on the server for fast loads and SEO') },

  { id: 'event-driven', name: { es: 'Arquitectura orientada a eventos', en: 'Event-driven architecture' }, kind: 'architecture', tier: 'B', summary: L('Servicios que reaccionan a eventos y colas, sin esperar una respuesta inmediata', 'Services that react to events and queues instead of waiting on a response') },
  { id: 'design-patterns', name: { es: 'Patrones de diseño', en: 'Design patterns' }, kind: 'architecture', tier: 'B', summary: L('Soluciones probadas a problemas recurrentes de diseño de software', 'Proven solutions to recurring software design problems') },

  // Practices
  { id: 'performance', name: { es: 'Optimización de rendimiento', en: 'Performance optimization' }, kind: 'practice', tier: 'B', summary: L('Medir y reducir tiempos de carga, tamaño de la aplicación y consumo de recursos', 'Measuring and cutting load times, bundle size and resource usage') },
  { id: 'accessibility', name: { es: 'Accesibilidad (WCAG)', en: 'Accessibility (WCAG)' }, kind: 'practice', tier: 'B', icon: 'w3c', summary: L('Interfaces usables por todas las personas, según las pautas WCAG del W3C', 'Interfaces everyone can use, following the W3C WCAG guidelines') },
  { id: 'seo', name: 'SEO', kind: 'practice', tier: 'C', summary: L('Sitios que los buscadores entienden y posicionan', 'Sites that search engines understand and rank') },
  { id: 'i18n', name: { es: 'Internacionalización (i18n)', en: 'Internationalization (i18n)' }, kind: 'practice', tier: 'B', icon: 'i18next', summary: L('Aplicaciones preparadas para varios idiomas', 'Applications ready for several languages') },
  { id: 'design-system', name: { es: 'Sistema de diseño', en: 'Design system' }, kind: 'practice', tier: 'B', icon: 'materialdesign', summary: L('Componentes y reglas visuales compartidos entre aplicaciones', 'Components and visual rules shared across apps') },
  { id: 'legacy-modernization', name: { es: 'Modernización de sistemas heredados', en: 'Legacy modernization' }, kind: 'practice', tier: 'B', summary: L('Reemplazar sistemas heredados por partes, sin detener la operación', 'Replacing legacy systems piece by piece, without stopping operations') },
  { id: 'teaching', name: { es: 'Docencia', en: 'Teaching' }, kind: 'practice', tier: 'B', summary: L('Enseñanza de programación en nivel superior', 'Teaching programming at college level') },

  // Management (CV: "Liderazgo y gestión" skills and role bullets)
  { id: 'tech-lead', name: { es: 'Liderazgo técnico', en: 'Technical leadership' }, kind: 'management', tier: 'A', summary: L('Responsable de las decisiones técnicas y de su calidad', 'Owning technical decisions and their quality') },
  { id: 'team-lead', name: { es: 'Liderazgo de equipos', en: 'Team leadership' }, kind: 'management', tier: 'A', summary: L('Conducción de equipos de desarrollo, QA y análisis', 'Leading development, QA and analysis teams') },
  { id: 'scrum', name: 'Scrum', kind: 'management', tier: 'A', summary: L('Marco ágil de trabajo por sprints, también como Scrum Master', 'Agile framework of sprints, also as Scrum Master') },
  { id: 'team-sizing', name: { es: 'Dimensionamiento de equipos', en: 'Team sizing' }, kind: 'management', tier: 'B', summary: L('Ajustar el tamaño del equipo a la demanda real del servicio', 'Fitting team size to the real demand of the service') },
  { id: 'hiring', name: { es: 'Incorporaciones y desvinculaciones', en: 'Hiring and offboarding' }, kind: 'management', tier: 'B', summary: L('Selección e incorporación de personas, y salidas ordenadas', 'Selecting and onboarding people, and orderly exits') },
  { id: 'roadmap', name: { es: 'Hoja de ruta con Product Owners', en: 'Roadmap with Product Owners' }, kind: 'management', tier: 'B', summary: L('Prioridades y plan de entregas acordados con producto', 'Priorities and delivery plan agreed with product') },
  { id: 'client-relationship', name: { es: 'Relación con clientes', en: 'Client relationship' }, kind: 'management', tier: 'B', summary: L('Interlocutor técnico frente al cliente', 'Technical counterpart for the client') },
  { id: 'service-management', name: { es: 'Gestión del servicio y soporte', en: 'Service and support management' }, kind: 'management', tier: 'B', summary: L('Incidencias, tiempos de respuesta y estabilidad del servicio', 'Incidents, response times and service stability') },

  { id: 'code-review', name: { es: 'Revisión de código', en: 'Code review' }, kind: 'management', tier: 'B', summary: L('Revisar los cambios del equipo antes de integrarlos, para sostener la calidad', 'Reviewing the team’s changes before they are merged, to keep quality up') },
  { id: 'mentoring', name: { es: 'Mentoría', en: 'Mentoring' }, kind: 'management', tier: 'B', summary: L('Acompañar el crecimiento técnico de las personas del equipo', 'Supporting the technical growth of the people on the team') },

  // AI
  { id: 'claude-code', name: 'Claude Code', kind: 'ai', tier: 'B', icon: 'claude', summary: L('Asistente de programación en la terminal, mi herramienta principal', 'Terminal coding assistant, my primary tool') },
  { id: 'codex', name: 'OpenAI Codex', kind: 'ai', tier: 'C', icon: 'openai', summary: L('Asistente de programación de OpenAI', 'OpenAI coding assistant') },
  { id: 'openai-api', name: 'OpenAI API', kind: 'ai', tier: 'B', icon: 'openai', summary: L('Modelos de lenguaje integrados en productos, como recomendaciones', 'Language models built into products, such as recommendations') },
  { id: 'gemini', name: 'Gemini', kind: 'ai', tier: 'C', icon: 'googlegemini', summary: L('Modelos de Google para asistentes y para programar', 'Google models for assistants and for coding') },

  // Tools
  { id: 'nx', name: 'Nx', kind: 'tool', tier: 'B', icon: 'nx', summary: L('Monorepos con varias aplicaciones y librerías compartidas', 'Monorepos with several apps and shared libraries') },
  { id: 'eslint', name: 'ESLint', kind: 'tool', tier: 'C', icon: 'eslint', summary: L('Análisis estático que detecta errores y aplica reglas de código', 'Static analysis that catches bugs and enforces code rules') },
  { id: 'prettier', name: 'Prettier', kind: 'tool', tier: 'C', icon: 'prettier', summary: L('Formato de código automático y uniforme', 'Automatic, consistent code formatting') },
  { id: 'github', name: 'GitHub', kind: 'tool', tier: 'C', icon: 'github', summary: L('Repositorios, revisiones de código y automatización', 'Repositories, code review and automation') },
  { id: 'jira', name: 'Jira', kind: 'tool', tier: 'C', icon: 'jira', summary: L('Seguimiento de tareas y sprints', 'Task and sprint tracking') },
  { id: 'asana', name: 'Asana', kind: 'tool', tier: 'C', icon: 'asana', summary: L('Organización de tareas del equipo', 'Team task management') },
  { id: 'figma', name: 'Figma', kind: 'tool', tier: 'C', icon: 'figma', summary: L('Diseño de interfaces y traspaso a desarrollo', 'Interface design and developer handoff') },
  { id: 'lighthouse', name: 'Lighthouse', kind: 'tool', tier: 'C', evidence: 'study', learned: L('Cursos certificados y este sitio', 'Certified courses and this site'), icon: 'lighthouse', summary: L('Auditorías automáticas de rendimiento, accesibilidad y SEO', 'Automated performance, accessibility and SEO audits') },
  { id: 'powerbi', name: 'Power BI', kind: 'tool', tier: 'B', icon: 'powerbi', summary: L('Tableros e informes de inteligencia de negocios', 'Business intelligence dashboards and reports') },
];

export const techList: readonly Tech[] = list;
export const techById: ReadonlyMap<string, Tech> = new Map(list.map((t) => [t.id, t]));

/** Throws at build time on unknown ids, so typos never reach production. */
export const getTech = (id: string): Tech => {
  const tech = techById.get(id);
  if (!tech) throw new Error(`Unknown tech id: "${id}"`);
  return tech;
};

export const getCategory = (kind: TechKind): TechCategory => techKindById.get(kind)!;

// A tech id must never equal a category slug: /tecnologias/<x>/ would be ambiguous.
for (const k of techKinds) {
  for (const s of [k.slug.es, k.slug.en]) if (techById.has(s)) throw new Error(`Category slug "${s}" collides with a tech id`);
}
