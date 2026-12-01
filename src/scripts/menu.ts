/**
 * Small-screen menu (below 66rem): a disclosure button that opens a sheet
 * with the navigation and the preferences (language, sound, theme).
 *
 * While open the sheet behaves like a modal: everything outside the header
 * is inert, the page does not scroll, Esc closes it and focus returns to the
 * button. Following a link, going back to a cached page or widening the
 * window past the breakpoint closes it. On wide screens the same markup is
 * the inline nav, so this script does nothing there.
 */
import { uiSound } from './sound';
import { PALETTE_CLOSE_EVENT, SEARCH_OPEN_EVENT } from './events';

const header = document.querySelector<HTMLElement>('.site-header');
const btn = document.querySelector<HTMLButtonElement>('[data-menu-btn]');
const panel = document.querySelector<HTMLElement>('[data-menu-panel]');
const narrow = matchMedia('(max-width: 65.99rem)');

if (header && btn && panel) {
  const root = document.documentElement;
  let inerted: HTMLElement[] = [];

  const isOpen = () => btn.getAttribute('aria-expanded') === 'true';

  const open = () => {
    if (isOpen() || !narrow.matches) return;
    btn.setAttribute('aria-expanded', 'true');
    header.classList.add('menu-open');
    root.classList.add('scroll-lock');
    // Everything but the header leaves the tab order and the accessibility tree.
    inerted = [...document.body.children].filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el !== header && !el.inert && !el.contains(header),
    );
    inerted.forEach((el) => (el.inert = true));
    uiSound('open');
    (panel.querySelector<HTMLElement>('a[aria-current="page"]') ?? panel.querySelector<HTMLElement>('a'))?.focus();
  };

  const close = ({ focusButton = true, sound = true } = {}) => {
    if (!isOpen()) return;
    document.dispatchEvent(new Event(PALETTE_CLOSE_EVENT));
    btn.setAttribute('aria-expanded', 'false');
    header.classList.remove('menu-open');
    root.classList.remove('scroll-lock');
    inerted.forEach((el) => (el.inert = false));
    inerted = [];
    if (sound) uiSound('close');
    if (focusButton) btn.focus();
  };

  btn.addEventListener('click', () => (isOpen() ? close() : open()));

  // Capture phase: the palette list inside the sheet closes first on its own Esc.
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Escape' || !isOpen()) return;
      if (document.getElementById('palette-menu')?.hidden === false) return;
      close();
    },
    true,
  );

  panel.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a[href]')) close({ focusButton: false, sound: false });
  });

  // The search dialog takes over (button or Ctrl+K / ⌘K): the sheet steps aside.
  document.addEventListener(SEARCH_OPEN_EVENT, () => close({ focusButton: false, sound: false }));

  addEventListener('pageshow', () => close({ focusButton: false, sound: false }));
  narrow.addEventListener('change', () => {
    if (!narrow.matches) close({ focusButton: false, sound: false });
  });
}

export {};
