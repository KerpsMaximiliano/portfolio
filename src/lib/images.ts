import type { ImageMetadata } from 'astro';
import type { Lang } from '../i18n/types';
import { screenshotAlts } from '../data/screenshots';

/**
 * Project screenshots downloaded once by scripts/fetch-images.mjs and optimized
 * at build time by astro:assets. Nothing is requested from Cloudinary at runtime.
 */
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/projects/*/*.webp', { eager: true });

const bySlug = new Map<string, ImageMetadata[]>();
for (const path of Object.keys(files).sort()) {
  const slug = path.split('/').at(-2)!;
  const list = bySlug.get(slug) ?? [];
  list.push(files[path]!.default);
  bySlug.set(slug, list);
}

// Every screenshot needs its description (src/data/screenshots.ts).
for (const [slug, list] of bySlug) {
  const alts = screenshotAlts[slug]?.length ?? 0;
  if (alts !== list.length) throw new Error(`${slug}: ${list.length} screenshots but ${alts} alt texts`);
}

/** Alt text of a project's n-th screenshot (0-based). */
export const screenshotAlt = (slug: string, index: number, lang: Lang): string => screenshotAlts[slug]![index]![lang];

export const projectImages = (slug: string): ImageMetadata[] => bySlug.get(slug) ?? [];

export const WIDTHS = [320, 480, 640, 800, 1024, 1280, 1600];
