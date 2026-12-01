/**
 * The CV offered on each language's pages: the PDF in that language when it is
 * in public/cv/, the Spanish one otherwise (labelled as Spanish). File sizes
 * are read at build, so the label never drifts from the real file. With no
 * PDF at all, no CV is offered anywhere (buttons, llms.txt).
 */
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { Lang } from '../i18n/types';

const FILES: Record<Lang, string> = {
  es: 'maximiliano-kerps-cv.pdf',
  en: 'maximiliano-kerps-cv-en.pdf',
};

const PUBLIC_CV = join(process.cwd(), 'public', 'cv');

export interface CvFile {
  href: string;
  /** Language of the PDF itself (may differ from the page's). */
  lang: Lang;
  /** Human size, e.g. "101 KB". */
  size: string;
}

const file = (lang: Lang): CvFile | null => {
  const path = join(PUBLIC_CV, FILES[lang]);
  if (!existsSync(path)) return null;
  return { href: `/cv/${FILES[lang]}`, lang, size: `${Math.round(statSync(path).size / 1024)} KB` };
};

export const cvFor = (lang: Lang): CvFile | null => file(lang) ?? file('es');
