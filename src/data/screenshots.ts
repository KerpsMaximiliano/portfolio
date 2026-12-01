import { L, type Localized } from '../i18n/types';

/**
 * Alt text for every project screenshot, in file order (01.webp, 02.webp…),
 * written by looking at each image: what the screen shows, under 125
 * characters, no "image of". The build fails if a project's count does not
 * match its files (see lib/images.ts), so a new screenshot never ships
 * without a description.
 */

export const screenshotAlts: Readonly<Record<string, Localized[]>> = {
  ams: [
    L('Panel de parámetros de Sancor Salud: búsqueda de nacionalidades y menú lateral de catálogos', 'Sancor Salud parameters panel: nationality search and a side menu of catalogs'),
    L('Formulario para crear un producto: código, descripción, abreviatura, tipo y administrador', 'Form to create a product: code, description, abbreviation, type and managing product'),
    L('Búsqueda de reglas para novedades automáticas por fuente de ingreso, producto y plan', 'Search for automatic update rules by income source, product and plan'),
    L('Asistente para crear una regla de movimientos: origen, producto, plan y tipo de movimiento', 'Wizard to create a movement rule: source, product, plan and movement type'),
    L('Búsqueda de tambos por entidad, con botones para buscar y limpiar', 'Dairy farm search by entity, with search and clear buttons'),
    L('Formulario para crear una empresa que factura, con nombre y domicilio', 'Form to create a billing company, with name and address'),
  ],
  'cpau-administrador': [
    L('Panel de administración del CPAU: tabla de secciones del sitio con ruta, estado y fechas', 'CPAU admin panel: table of site sections with path, status and dates'),
    L('Listado de contenidos con título, fechas de publicación y de modificación', 'Content list with title, publication and last edit dates'),
    L('Edición de una imagen en un cuadro de diálogo, sobre el listado de imágenes', 'Editing an image in a dialog, over the image list'),
    L('Contenidos de la revista Notas con tipo y fechas de creación y modificación', 'Notas magazine content with type and creation and edit dates'),
    L('Roles del sistema: administrador, matriculados, docentes, estudiantes y otros', 'System roles: administrator, members, teachers, students and more'),
    L('Catálogo de productos de venta con categoría, precios y orden', 'Sales product catalog with category, prices and order'),
  ],
  'cpau-revistas': [
    L('Archivo de revistas Notas CPAU: grilla de portadas con filtros por colección', 'Notas CPAU magazine archive: grid of covers with collection filters'),
    L('Colección CPAU Info filtrada: cinco portadas numeradas del 01 al 05', 'CPAU Info collection filtered: five covers numbered 01 to 05'),
    L('Sección de notas con filtros por tema y una grilla de fotografías de arquitectura', 'Articles section with topic filters and a grid of architecture photos'),
    L('Nota sobre la ex autopista AU3 con texto y un plano urbano', 'Article about the former AU3 highway with text and an urban map'),
    L('Visor de lectura con la portada del número 31, «Moderna Buenos Aires»', 'Reader showing the cover of issue 31, “Moderna Buenos Aires”'),
    L('Visor de lectura a doble página, como un libro abierto', 'Two-page reader view, like an open book'),
  ],
  'cpau-usuario': [
    L('Portada del portal del CPAU: noticias destacadas, agenda y accesos a servicios', 'CPAU portal home: featured news, events agenda and service links'),
    L('Resultados de búsqueda con filtros por fecha y la ruta de cada resultado', 'Search results with date filters and the path of each result'),
    L('Página «¿Qué es el CPAU?» con las funciones principales del Consejo', '“¿Qué es el CPAU?” page listing the Council’s main functions'),
    L('Listado de noticias con imagen y resumen, y filtros por fecha y etiqueta', 'News list with image and summary, and date and tag filters'),
    L('Agenda de actividades ordenada por fecha, con filtros por etiqueta', 'Events agenda ordered by date, with tag filters'),
    L('Inicio de sesión sobre una fotografía de arquitectura en hormigón', 'Login form over a photo of concrete architecture'),
  ],
  fashionar: [
    L('Portada de FashionAR: bienvenida al sitio de asesoramiento de imagen y botón para comenzar', 'FashionAR home: welcome to the image consulting site and a get-started button'),
    L('Inicio de sesión sobre un mosaico de fotos de mujeres de distintas edades', 'Login form over a mosaic of photos of women of different ages'),
    L('Sección «¿Qué es FashionAR?»: sistema inteligente de recomendación de atuendos', '“¿Qué es FashionAR?” section: smart outfit recommendation system'),
    L('Planes para marcas de indumentaria: cuatro suscripciones mensuales con precios', 'Plans for clothing brands: four monthly subscriptions with prices'),
    L('Formulario de contacto con nombre, correo, teléfono y mensaje', 'Contact form with name, email, phone and message'),
    L('Formulario de registro para crear una cuenta, sobre el mosaico de fotos', 'Sign-up form to create an account, over the photo mosaic'),
  ],
  laia: [
    L('App de LaIA en el teléfono: ajustes de la página de la tienda, como slides, contacto y colores', 'LaIA app on a phone: store page settings such as slides, contact and colors'),
    L('Configuración de la tienda: métodos de pago, zonas y límites de entrega', 'Store settings: payment methods, delivery zones and limits'),
    L('Aviso para verificar los artículos de una factura antes de sumarlos al inventario', 'Prompt to check an invoice’s items before adding them to the inventory'),
    L('Selección de la dirección de entrega con mapa y campos de domicilio', 'Delivery address picker with a map and address fields'),
    L('Tablero de Figma con el mapa de flujos de la plataforma', 'Figma board mapping the platform’s flows'),
    L('Diseño en Figma del chat con el asistente de LaIA, con notas de comportamiento', 'Figma design of the chat with the LaIA assistant, with behavior notes'),
  ],
  'miinsys-administrador': [
    L('Inicio de sesión del panel de administración de Miinsys', 'Miinsys admin panel login'),
    L('Estadísticas de uso: gráficos de formularios por usuario, planta y grupo', 'Usage statistics: form charts by user, plant and group'),
    L('Planificación de actividades: búsqueda por empresa, supervisor, responsable y fechas', 'Activity planning: search by company, supervisor, owner and dates'),
    L('Formulario para crear una actividad con fecha, horario, líder y participantes', 'Form to create an activity with date, time, leader and participants'),
    L('Formulario para crear una acción ante incidencias, con responsable y alertas por correo', 'Form to create an incident action, with an owner and email alerts'),
    L('Creación de una lista de datos con atributos y carga de un archivo', 'Creating a data list with attributes and a file upload'),
  ],
  'miinsys-usuario': [
    L('Inicio de sesión de la app de gestión de servicios de Miinsys en el teléfono', 'Login screen of the Miinsys service management app on a phone'),
    L('Registro de asistencia con usuario, fecha, hora, ubicación y respuestas', 'Attendance record with user, date, time, location and answers'),
  ],
  nitrophyl: [
    L('Inicio de sesión del sistema de Nitrophyl', 'Nitrophyl system login'),
    L('Consulta de fórmulas del laboratorio, con búsqueda por nombre y material', 'Lab formula lookup, with search by name and material'),
    L('Alta de un lote en un panel lateral, con el panel de notificaciones abierto', 'Creating a batch in a side panel, with the notifications panel open'),
    L('Formulario de alta de un cliente con datos fiscales, domicilio y observaciones', 'New customer form with tax details, address and notes'),
    L('Formulario de alta de un molde con código, estado, propietario y ubicación', 'New mold form with code, status, owner and location'),
    L('Creación de una pieza compuesta a partir de piezas existentes', 'Creating a composite part from existing parts'),
  ],
  sofrecom: [
    L('Pantalla de bienvenida de Sofrecom con el lema «The Know-How Network»', 'Sofrecom welcome screen with the “The Know-How Network” tagline'),
    L('Página institucional de la consultora con su presentación y áreas de experiencia', 'Company page introducing the consultancy and its areas of expertise'),
    L('Página de empleo con ejemplos de proyectos de la consultora', 'Careers page with sample projects from the consultancy'),
    L('Página de eficiencia operativa con la descripción del servicio', 'Operational efficiency page describing the service'),
    L('Nota de prensa sobre una alianza estratégica en telecomunicaciones', 'Press release about a strategic telecom partnership'),
    L('Formulario de contacto con oficina, áreas de interés y mensaje', 'Contact form with office, areas of interest and message'),
  ],
  terraz: [
    L('Portada de Terraz con el logotipo de la desarrolladora', 'Terraz home with the developer’s logo'),
    L('Presentación de Terraz, desarrolladora de Rosario, y su forma de financiación', 'Introduction to Terraz, a Rosario developer, and its financing model'),
    L('Sección «Somos Terraz»: terrenos, profesionales, materiales y servicios', '“Somos Terraz” section: land, team, materials and services'),
    L('Página de contacto con datos de la oficina, espacio para el mapa y formulario de consulta', 'Contact page with office details, a map area and an inquiry form'),
    L('Club Terraz: producto de inversión inmobiliaria con documentos e imágenes', 'Club Terraz: a real estate investment product with documents and images'),
  ],
};
