/**
 * Post-build fixes before the CSP step:
 * - Astro emits src/pages/en/404.astro as dist/en/404/index.html; Cloudflare
 *   Pages looks for the nearest "404.html", so move it to dist/en/404.html.
 */
import { rename, rm, access } from 'node:fs/promises';
import { join } from 'node:path';
import { OUT_DIR } from './out-dir.mjs';

const dist = (p) => join(OUT_DIR, p);
const exists = (p) =>
  access(p).then(
    () => true,
    () => false,
  );

if (await exists(dist('en/404/index.html'))) {
  await rename(dist('en/404/index.html'), dist('en/404.html'));
  await rm(dist('en/404'), { recursive: true, force: true });
  console.log('Moved en/404/index.html → en/404.html');
}
