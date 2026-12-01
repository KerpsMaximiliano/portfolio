import type { Page } from '@playwright/test';

/**
 * Narrow screens keep the header preferences (language, sound, theme and
 * palette) in the menu sheet: open it when it is closed. No-op on wide
 * screens, where the menu button is hidden.
 */
export const showControls = async (page: Page) => {
  const btn = page.locator('[data-menu-btn]');
  if ((await btn.isVisible()) && (await btn.getAttribute('aria-expanded')) !== 'true') await btn.click();
};
