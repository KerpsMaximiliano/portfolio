/**
 * The content's date: the last commit's date, read once at build time, so the
 * same commit always builds the same sitemap and structured data (the build
 * time would change on every build). FALLBACK applies without git (an export).
 */
import { execSync } from 'node:child_process';

const FALLBACK = '2026-12-01T00:00:00Z';

const read = () => {
  try {
    const out = execSync('git log -1 --format=%cI', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return out && !Number.isNaN(Date.parse(out)) ? out : FALLBACK;
  } catch {
    return FALLBACK;
  }
};

/** ISO date-time of the last commit, e.g. "2026-12-01T12:30:00-03:00". */
export const CONTENT_DATE = read();

/** YYYY-MM-DD in UTC. */
export const CONTENT_DAY = new Date(CONTENT_DATE).toISOString().slice(0, 10);
