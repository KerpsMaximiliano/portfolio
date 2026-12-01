import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PW_PORT) || 4322;

/**
 * End-to-end checks against the built site, served with the same headers,
 * redirects and 404 behavior as Cloudflare Pages (scripts/serve.mjs).
 * Run `npm run build` first. OUT_DIR (default dist) picks the build to test
 * and PW_PORT the port, so a second build can be tested next to a running
 * preview: `OUT_DIR=dist-next PW_PORT=4330 npx playwright test`.
 *
 * Axe runs on every key route on desktop and on a few on mobile
 * (tests/a11y.spec.ts). The visual audit (tests/visual-audit.spec.ts) is
 * opt-in: VISUAL_AUDIT=1.
 */
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  // CI runners have 2 cores; locally Playwright picks half the cores.
  ...(process.env.CI ? { workers: 2 } : {}),
  timeout: 60_000,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `node scripts/serve.mjs --port ${PORT}`,
    port: PORT,
    reuseExistingServer: !process.env.CI,
  },
});
