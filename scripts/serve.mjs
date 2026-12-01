/**
 * Local preview of the build output (dist/, or OUT_DIR) that behaves like Cloudflare Pages for what this site
 * uses: _headers (CSP and security headers), _redirects, trailing
 * slash redirects and the nearest 404.html. Used by `npm run preview`, the
 * Playwright tests and Lighthouse CI.
 *
 *   npm run preview  [-- --port 4321]
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { OUT_DIR as DIST, OUT_NAME } from './out-dir.mjs';
const portArg = process.argv.indexOf('--port');
const PORT = portArg > -1 ? Number(process.argv[portArg + 1]) : 4321;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
};

/**
 * Parses the _headers format: a path pattern line, then indented "Name: value"
 * lines, or "! Name" to drop a header set by an earlier matching rule.
 */
const parseHeaders = (text) => {
  const rules = [];
  let current = null;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      current = { pattern: line.trim(), headers: {} };
      rules.push(current);
    } else if (current && line.trim().startsWith('!')) {
      current.headers[line.trim().slice(1).trim()] = null;
    } else if (current) {
      const i = line.indexOf(':');
      current.headers[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  }
  return rules;
};

/** Parses _redirects: "from to [status]" per line; a trailing "*" in "from" matches any rest of the path. */
const parseRedirects = (text) =>
  text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))
    .map((l) => {
      const [from, to, status = '301'] = l.split(/\s+/);
      return { from, to, status: Number(status) };
    });

const matches = (pattern, path) =>
  new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`).test(path);

/**
 * _headers and _redirects are re-read whenever they change on disk. Reading
 * them once at startup served a stale CSP after a rebuild: the new pages'
 * inline-script hashes were missing, so the browser blocked those scripts
 * (the pre-paint theme script among them) until the server was restarted.
 */
const watched = (name, parse) => {
  let mtime = -1;
  let value = parse('');
  return async () => {
    const s = await stat(join(DIST, name)).catch(() => null);
    const m = s?.mtimeMs ?? 0;
    if (m !== mtime) {
      mtime = m;
      value = parse(s ? await readFile(join(DIST, name), 'utf8').catch(() => '') : '');
    }
    return value;
  };
};
const headerRules = watched('_headers', parseHeaders);
const redirectRules = watched('_redirects', parseRedirects);

const resolve = async (urlPath) => {
  const clean = normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, '');
  const candidates = [join(DIST, clean), join(DIST, clean, 'index.html')];
  for (const file of candidates) {
    const s = await stat(file).catch(() => null);
    if (s?.isFile()) return file;
  }
  return null;
};

/** Nearest 404.html walking up from the requested path, like Cloudflare Pages. */
const notFoundFor = async (path) => {
  const parts = path.split('/').filter(Boolean);
  for (let i = parts.length; i >= 0; i--) {
    const file = join(DIST, ...parts.slice(0, i), '404.html');
    if ((await stat(file).catch(() => null))?.isFile()) return file;
  }
  return null;
};

createServer(async (req, res) => {
  const path = new URL(req.url ?? '/', 'http://localhost').pathname;
  const [rules, redirects] = await Promise.all([headerRules(), redirectRules()]);
  for (const rule of rules) if (matches(rule.pattern, path)) for (const [k, v] of Object.entries(rule.headers)) {
      if (v === null) res.removeHeader(k);
      else res.setHeader(k, v);
    }

  // HSTS and upgrade-insecure-requests make no sense on plain-HTTP localhost.
  res.removeHeader('Strict-Transport-Security');
  const csp = res.getHeader('Content-Security-Policy');
  if (typeof csp === 'string') res.setHeader('Content-Security-Policy', csp.replace('; upgrade-insecure-requests', ''));

  const redirect = redirects.find(
    (r) => r.from === path || r.from === `${path}/` || (r.from.endsWith('*') && path.startsWith(r.from.slice(0, -1))),
  );
  if (redirect) {
    res.writeHead(redirect.status, { Location: redirect.to }).end();
    return;
  }

  // Cloudflare Pages redirects /dir to /dir/.
  if (!extname(path) && !path.endsWith('/')) {
    res.writeHead(308, { Location: `${path}/` }).end();
    return;
  }

  const file = await resolve(path);
  if (!file) {
    const page = await notFoundFor(path);
    res.writeHead(404, { 'Content-Type': TYPES['.html'] });
    res.end(page ? await readFile(page) : 'Not found');
    return;
  }
  res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' });
  res.end(await readFile(file));
}).listen(PORT, () => console.log(`Serving ${OUT_NAME}/ with _headers and _redirects on http://localhost:${PORT}`));
