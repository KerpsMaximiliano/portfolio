import type { Localized } from '../i18n/types';

export const industries = {
  'agro-logistics': { es: 'Agro y logística', en: 'Agribusiness and logistics' },
  travel: { es: 'Transporte de pasajeros', en: 'Passenger transport' },
  ecommerce: { es: 'E-commerce', en: 'E-commerce' },
  manufacturing: { es: 'Industria y laboratorio', en: 'Manufacturing and lab' },
  'real-estate': { es: 'Inmobiliario', en: 'Real estate' },
  institutional: { es: 'Institucional', en: 'Professional bodies' },
  'hr-safety': { es: 'Seguridad e higiene', en: 'Health and safety' },
  fashion: { es: 'Moda', en: 'Fashion' },
  telecom: { es: 'Telecomunicaciones', en: 'Telecommunications' },
  health: { es: 'Salud', en: 'Healthcare' },
  banking: { es: 'Banca', en: 'Banking' },
  'public-sector': { es: 'Sector público', en: 'Public sector' },
  education: { es: 'Educación', en: 'Education' },
} as const satisfies Record<string, Localized>;

export type IndustryId = keyof typeof industries;
