/**
 * Command palette entry points: the header search button and Ctrl+K / ⌘K.
 * Tiny on purpose: the palette itself (scripts/palette.ts) and its search
 * index are loaded only the first time it is opened, never on page load.
 */
import { SEARCH_OPEN_EVENT } from './events';

const button = document.querySelector<HTMLButtonElement>('[data-search-trigger]');

if (button) {
  // The button shows the shortcut (Ctrl K by default, ⌘ K on Apple platforms).
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform || navigator.platform || navigator.userAgent;
  const shortcut = button.querySelector<HTMLElement>('[data-shortcut]');
  if (/mac|iphone|ipad/i.test(platform) && shortcut) shortcut.dataset.shortcut = '⌘ K';

  let loading: Promise<typeof import('./palette')> | undefined;
  const open = () => {
    // Anything modal on the page (the menu sheet) steps aside first.
    document.dispatchEvent(new Event(SEARCH_OPEN_EVENT));
    loading ??= import('./palette');
    loading.then((m) => m.openPalette(button)).catch(() => (loading = undefined));
  };

  button.addEventListener('click', open);
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      open();
    }
  });
}

export {};
