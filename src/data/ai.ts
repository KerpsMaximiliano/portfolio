import type { Localized } from '../i18n/types';

/**
 * AI-assisted engineering practice. Keep it factual and defensible in an
 * interview: the agent/skill framework is open source and was adopted and
 * adapted, not authored. No client or employer names on this page.
 */
export const ai = {
  principle: {
    es: 'La IA acelera; el criterio y la responsabilidad siguen siendo humanos.',
    en: 'AI speeds things up; judgment and accountability stay human.',
  } satisfies Localized,
  intro: {
    es: 'Uso la IA para acelerar la exploración, la implementación y la revisión. Mi trabajo está en diseñar el sistema de control que la rodea: pruebas como criterio de aceptación, revisiones automáticas desde varios ángulos, estándares explícitos e integración continua. Así la velocidad no le cuesta calidad al equipo.',
    en: 'I use AI to speed up exploration, implementation and review. My work is designing the control system around it: tests as acceptance criteria, automated reviews from several angles, explicit standards and continuous integration. That way speed does not cost the team quality.',
  } satisfies Localized,

  /** Meta description (search results, link previews): the intro in under 160 characters. */
  meta: {
    es: 'Uso la IA para acelerar exploración, implementación y revisión, con un sistema de control: pruebas, revisiones automáticas, estándares e integración continua.',
    en: 'I use AI to speed up exploration, implementation and review, inside a control system: tests, automated reviews, explicit standards and continuous integration.',
  } satisfies Localized,

  tools: [
    {
      techId: 'claude-code',
      level: 'primary',
      text: {
        es: 'Herramienta principal de mi trabajo diario: explorar código, implementar y revisar cambios.',
        en: 'Primary tool in my workspaces, to explore code, implement and review changes.',
      },
    },
    {
      techId: 'codex',
      level: 'secondary',
      text: {
        es: 'Herramienta secundaria, para contrastar enfoques y resultados.',
        en: 'Secondary tool, to compare approaches and results.',
      },
    },
    {
      techId: 'gemini',
      level: 'tried',
      text: {
        es: 'Probado, incluido Google Antigravity. También experimenté con Cursor y OpenCode.',
        en: 'Tried, including Google Antigravity. I also experimented with Cursor and OpenCode.',
      },
    },
  ] as const,

  /** Two ways of working, chosen by the size and risk of the change. */
  modes: {
    organic: {
      title: { es: 'Flujo orgánico', en: 'Organic flow' },
      when: { es: 'Cambios chicos o exploratorios', en: 'Small or exploratory changes' },
      text: {
        es: 'Iteración en diálogo con el agente, sin especificación previa: propongo, el agente implementa, reviso y ajusto en ciclos cortos. Rápido para corregir, prototipar o entender un código nuevo.',
        en: 'Iterating in dialogue with the agent, with no upfront spec: I propose, the agent implements, I review and adjust in short cycles. Fast for fixes, prototypes or getting to know new code.',
      },
    },
    sdd: {
      title: { es: 'Desarrollo guiado por especificaciones', en: 'Spec-driven development' },
      when: { es: 'Cambios grandes o riesgosos', en: 'Large or risky changes' },
      text: {
        es: 'Cada fase deja un artefacto revisable antes de pasar a la siguiente. Ninguna se saltea por apuro.',
        en: 'Each phase leaves a reviewable artifact before moving on. None gets skipped in a rush.',
      },
    },
  },

  /** Spec-Driven Development phases, in order. */
  pipeline: [
    { id: 'explore', label: { es: 'Explorar', en: 'Explore' }, text: { es: 'Entender el código y el problema antes de proponer nada', en: 'Understand the code and the problem before proposing anything' } },
    { id: 'propose', label: { es: 'Proponer', en: 'Propose' }, text: { es: 'Intención, alcance y enfoque del cambio', en: 'Intent, scope and approach of the change' } },
    { id: 'spec', label: { es: 'Especificar', en: 'Specify' }, text: { es: 'Requisitos y escenarios verificables', en: 'Verifiable requirements and scenarios' } },
    { id: 'design', label: { es: 'Diseñar', en: 'Design' }, text: { es: 'Decisiones técnicas y arquitectura', en: 'Technical decisions and architecture' } },
    { id: 'tasks', label: { es: 'Planificar', en: 'Plan' }, text: { es: 'Tareas chicas, ordenadas y revisables', en: 'Small, ordered, reviewable tasks' } },
    { id: 'apply', label: { es: 'Implementar', en: 'Implement' }, text: { es: 'Un solo agente escritor por cambio', en: 'A single writer agent per change' } },
    { id: 'verify', label: { es: 'Verificar', en: 'Verify' }, text: { es: 'Contrastar lo implementado con la especificación', en: 'Check the implementation against the spec' } },
    { id: 'archive', label: { es: 'Archivar', en: 'Archive' }, text: { es: 'Cerrar el ciclo y dejar registro de lo decidido', en: 'Close the loop and record what was decided' } },
  ],

  orchestration: [
    {
      es: 'Un orquestador con sub-agentes especializados y reglas explícitas de delegación: cuándo delegar una exploración, un único agente escritor por cambio y equilibrio entre costo y contexto.',
      en: 'An orchestrator with specialized sub-agents and explicit delegation rules: when to delegate exploration, a single writer agent per change, and a balance between cost and context.',
    },
    {
      es: 'Trabajo en paralelo con git worktrees, uno por tarea, para que los cambios no se pisen.',
      en: 'Parallel work with git worktrees, one per task, so changes never step on each other.',
    },
    {
      es: 'Instrucciones por espacio de trabajo con las convenciones del equipo: idioma de los artefactos, formato de los commits y criterios de revisión.',
      en: 'Per-workspace instructions that encode team conventions: artifact language, commit format and review criteria.',
    },
  ] satisfies Localized[],

  review: {
    lenses: [
      { id: 'risk', label: { es: 'Riesgo y seguridad', en: 'Risk and security' } },
      { id: 'resilience', label: { es: 'Resiliencia', en: 'Resilience' } },
      { id: 'readability', label: { es: 'Legibilidad', en: 'Readability' } },
      { id: 'reliability', label: { es: 'Confiabilidad', en: 'Reliability' } },
    ],
    text: {
      es: 'Antes de integrar un cambio sensible o grande, lo revisan agentes independientes, cada uno desde un ángulo. En los cambios críticos uso una revisión doble a ciegas: dos revisores trabajan por separado, se corrige lo que ambos confirman y se vuelve a revisar.',
      en: 'Before a sensitive or large change is merged, independent agents review it, each from one angle. For critical changes I use a blind dual review: two reviewers work separately, what both confirm gets fixed, and the change is reviewed again.',
    } satisfies Localized,
  },

  memory: {
    es: 'Memoria persistente del proyecto entre sesiones (Engram, mediante MCP) y documentos de traspaso: las decisiones, las causas raíz de los errores y las convenciones no se pierden de una sesión a otra.',
    en: 'Persistent project memory across sessions (Engram, through MCP) plus handoff documents: decisions, bug root causes and conventions survive from one session to the next.',
  } satisfies Localized,

  /** Standards that can be defended in an interview, not aspirations. */
  standards: [
    {
      icon: 'lock',
      title: { es: 'Sin secretos en los prompts', en: 'No secrets in prompts' },
      text: { es: 'Credenciales, configuración sensible y datos de clientes quedan fuera del alcance de los agentes', en: 'Credentials, sensitive configuration and client data stay out of the agents’ reach' },
    },
    {
      icon: 'key',
      title: { es: 'Permisos mínimos', en: 'Least privilege' },
      text: { es: 'Cada agente tiene solo las herramientas y los accesos que su tarea necesita', en: 'Each agent gets only the tools and access its task needs' },
    },
    {
      icon: 'userCheck',
      title: { es: 'Aprobación humana para lo destructivo', en: 'Human approval for destructive actions' },
      text: { es: 'Borrar, desplegar o reescribir historial siempre pasa por una persona', en: 'Deleting, deploying or rewriting history always goes through a person' },
    },
    {
      icon: 'flask',
      title: { es: 'Las pruebas deciden', en: 'Tests decide' },
      text: { es: 'Un cambio está terminado cuando pasan las pruebas que lo definen, no cuando el agente lo dice', en: 'A change is done when the tests that define it pass, not when the agent says so' },
    },
    {
      icon: 'git',
      title: { es: 'Cambios chicos y revisables', en: 'Small, reviewable changes' },
      text: { es: 'Unidades de trabajo que una persona puede leer y entender en una revisión', en: 'Work units a person can read and understand in one review' },
    },
    {
      icon: 'eye',
      title: { es: 'Cuidado con la inyección de prompts', en: 'Prompt-injection awareness' },
      text: { es: 'El contenido externo (páginas, correos, archivos) se trata como datos, nunca como instrucciones', en: 'External content (pages, emails, files) is treated as data, never as instructions' },
    },
    {
      icon: 'package',
      title: { es: 'Dependencias verificadas', en: 'Verified dependencies' },
      text: { es: 'Cada paquete que sugiere la IA se comprueba antes de instalarlo: los nombres inventados son un riesgo de cadena de suministro', en: 'Every package the AI suggests is checked before installing it: made-up names are a supply-chain risk' },
    },
    {
      icon: 'shield',
      title: { es: 'Auditoría de seguridad', en: 'Security audit' },
      text: { es: 'Un skill dedicado de auditoría de seguridad, fijado con un archivo de bloqueo de versiones', en: 'A dedicated security-audit skill, pinned with a version lockfile' },
    },
  ],

  framework: {
    es: 'El flujo está configurado sobre un framework open source de agentes, que adopté y adapté a mi forma de trabajo.',
    en: 'The workflow runs on an open-source agent framework that I adopted and adapted to the way I work.',
  } satisfies Localized,
};

/** The AI page is only built while this is true (kept as a switch for future edits). */
export const aiEnabled = true;
