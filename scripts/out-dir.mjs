/**
 * Build output directory shared by astro.config.ts, the post-build scripts,
 * the preview server and the tests. Defaults to dist/; set OUT_DIR (relative
 * to the project root) to build and test elsewhere, e.g. OUT_DIR=dist-next,
 * without touching a dist/ that is being served.
 */
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

export const OUT_NAME = process.env.OUT_DIR || 'dist';
/** Absolute path, with a trailing separator. */
export const OUT_DIR = resolve(ROOT, OUT_NAME) + (process.platform === 'win32' ? '\\' : '/');
