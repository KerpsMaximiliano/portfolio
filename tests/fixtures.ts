/**
 * Shared Playwright `test`: every page gets an empty stand-in for the
 * Cloudflare Web Analytics beacon. The CSP still has to allow it (the request
 * is made), but no test talks to Cloudflare: from localhost its reports fail
 * CORS and would show up as console errors.
 *
 * Covers the default `context`/`page` fixtures.
 */
import { test as base, expect, type BrowserContext } from '@playwright/test';

export const BEACON = 'https://static.cloudflareinsights.com/**';

const stubBeacon = (context: BrowserContext) =>
  context.route(BEACON, (route) => route.fulfill({ contentType: 'text/javascript', body: '' }));

/**
 * Pages a test opens itself (browser.newPage) are left alone: request
 * interception changes how Chromium runs cross-document view transitions, which
 * those tests check. Their error lists drop only the analytics reports instead.
 */
export const isAnalyticsNoise = (text: string) => /cloudflareinsights\.com/.test(text) || text === 'Failed to load resource: net::ERR_FAILED';

export const test = base.extend<{ context: BrowserContext }>({
  context: async ({ context }, use) => {
    await stubBeacon(context);
    await use(context);
  },
});

export { expect };
