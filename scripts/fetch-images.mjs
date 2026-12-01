/**
 * One-off image import: downloads each Cloudinary original ONCE into
 * src/assets so the site never requests Cloudinary at runtime.
 * Existing files are skipped, so it is safe to re-run.
 *
 *   node scripts/fetch-images.mjs
 *
 * Images are then optimized at build time by astro:assets (AVIF/WebP, srcset).
 */
import { mkdir, writeFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { projects } from '../src/data/projects.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://res.cloudinary.com/maximilianokerps/image/upload/';

const exists = (p) =>
  access(p).then(
    () => true,
    () => false,
  );

const jobs = [
  ...projects.flatMap((p) =>
    (p.images ?? []).map((id, i) => ({
      id,
      file: `src/assets/projects/${p.slug}/${String(i + 1).padStart(2, '0')}.webp`,
    })),
  ),
];

let downloaded = 0;
for (const { id, file } of jobs) {
  const target = join(ROOT, file);
  if (await exists(target)) continue;
  const res = await fetch(BASE + id);
  if (!res.ok) throw new Error(`${id}: HTTP ${res.status}`);
  await mkdir(dirname(target), { recursive: true });
  // Sources are stored as high-quality WebP to keep the repository light.
  await writeFile(target, await sharp(Buffer.from(await res.arrayBuffer())).webp({ quality: 92 }).toBuffer());
  downloaded++;
  console.log(`✓ ${file}`);
}
console.log(`${downloaded} downloaded, ${jobs.length - downloaded} already present.`);
