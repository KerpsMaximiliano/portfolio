/**
 * Post-build: computes the SHA-256 of every inline <script> in every built
 * page (<out dir>/**\/*.html, see scripts/out-dir.mjs) and writes the final
 * Content-Security-Policy into <out dir>/_headers. Every page is read, so a
 * script that exists on a single page is still allowed there.
 *
 * Scripts: 'self' + exact hashes (no 'unsafe-inline'), so injected markup
 * cannot run code. Styles keep 'unsafe-inline' because Astro inlines small
 * stylesheets and some components use style attributes for CSS variables;
 * CSS cannot execute code, and every other directive stays locked down.
 */
import { createHash } from 'node:crypto';
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { ANALYTICS } from '../src/config.ts';
import { OUT_DIR as DIST } from './out-dir.mjs';

const files = (await readdir(DIST, { recursive: true }))
  .filter((f) => f.endsWith('.html'))
  .map((f) => join(DIST, f));
const hashes = new Set();
const inline = /<script(?![^>]*\bsrc=)(?![^>]*type="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g;

for (const file of files) {
  const html = await readFile(file, 'utf8');
  for (const [, body] of html.matchAll(inline)) {
    if (!body.trim()) continue;
    hashes.add(`'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`);
  }
}

const analytics = ANALYTICS.enabled && ANALYTICS.token;
const csp = [
  "default-src 'self'",
  `script-src 'self' ${[...hashes].sort().join(' ')}${analytics ? ' https://static.cloudflareinsights.com' : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self'${analytics ? ' https://cloudflareinsights.com' : ''}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "manifest-src 'self'",
  'upgrade-insecure-requests',
].join('; ');

const headersFile = join(DIST, '_headers');
const template = await readFile(headersFile, 'utf8');
const PLACEHOLDER = 'Content-Security-Policy: __CSP__';
if (!template.includes(PLACEHOLDER)) throw new Error(`${headersFile} has no CSP placeholder`);
await writeFile(headersFile, template.replace(PLACEHOLDER, `Content-Security-Policy: ${csp}`));

console.log(`CSP written: ${hashes.size} inline script hash(es) from ${files.length} pages.`);
