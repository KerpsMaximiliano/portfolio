/**
 * Two-state theme toggle (light / dark).
 *
 * - First visit, nothing stored: the page follows the OS theme
 *   (prefers-color-scheme, in CSS), and keeps following it live.
 * - A click switches to the opposite of the theme on screen and stores that
 *   explicit choice in localStorage; the next click switches back (also
 *   stored). The inline script in Layout applies the stored choice before
 *   first paint on every page, so it never reverts on navigation.
 * - The button is named by what a click does ("Cambiar a tema claro"), with a
 *   matching tooltip; its icon (the theme it switches to) is pure CSS, so it is
 *   right before this script runs.
 *
 * Palette (the button next to it): a disclosure with the four palettes as
 * native radios. The choice is stored ("palette") and applied before first
 * paint by the same head script; Cobalto is the default. Esc, a click outside
 * or tabbing out closes the list (Esc returns focus to its button).
 *
 * Where the View Transition API exists and motion is allowed, a new theme or
 * palette is revealed in a circle that grows from the control; a change
 * during that transition is ignored instead of starting an overlapping one.
 */
import { uiSound } from './sound';
import { PALETTE_CLOSE_EVENT } from './events';

type Theme = 'light' | 'dark';
const KEY = 'theme';

const isTheme = (v: unknown): v is Theme => v === 'light' || v === 'dark';

const root = document.documentElement;
const osDark = matchMedia('(prefers-color-scheme: dark)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

/** The theme on screen: the explicit choice, or the OS theme. */
const current = (): Theme => {
  const explicit = root.dataset.theme;
  if (isTheme(explicit)) return explicit;
  return osDark.matches ? 'dark' : 'light';
};
const opposite = (t: Theme): Theme => (t === 'dark' ? 'light' : 'dark');

const init = () => {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const tip = btn.querySelector<HTMLElement>('[data-tip]');

  const render = () => {
    const label = (opposite(current()) === 'dark' ? btn.dataset.toDark : btn.dataset.toLight) ?? '';
    btn.setAttribute('aria-label', label);
    if (tip) tip.textContent = label;
  };

  const apply = (theme: Theme) => {
    root.dataset.theme = theme;
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      /* storage blocked: the choice still applies to this page */
    }
    render();
  };

  render();

  // No explicit choice yet: CSS already follows the OS; keep the label in sync.
  osDark.addEventListener('change', () => {
    if (!isTheme(root.dataset.theme)) render();
  });

  // Another tab changed the theme.
  addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    if (isTheme(e.newValue)) root.dataset.theme = e.newValue;
    else delete root.dataset.theme;
    render();
  });

  let busy = false;

  /** Applies `change` revealed in a circle from `from` (or at once without the API or with reduced motion). */
  const reveal = (from: HTMLElement, change: () => void) => {
    if (busy) return;
    if (!document.startViewTransition || reduced.matches) {
      change();
      return;
    }
    busy = true;
    const r = from.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

    root.classList.add('theme-vt');
    const vt = document.startViewTransition(change);
    vt.ready
      .then(() =>
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 520, easing: 'cubic-bezier(0.45, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
        ),
      )
      .catch(() => {
        /* transition skipped: the change is already applied */
      });
    vt.finished
      .catch(() => {
        /* aborted transitions still applied the change */
      })
      .finally(() => {
        root.classList.remove('theme-vt');
        busy = false;
      });
  };

  btn.addEventListener('click', () => {
    if (busy) return;
    const next = opposite(current());
    uiSound(next === 'dark' ? 'themeDark' : 'themeLight');
    reveal(btn, () => apply(next));
  });

  initPalette(reveal);
};

/* ---------- Palette ---------- */

const PALETTE_KEY = 'palette';

const initPalette = (reveal: (from: HTMLElement, change: () => void) => void) => {
  const toggle = document.getElementById('palette-toggle');
  const menu = document.getElementById('palette-menu');
  if (!toggle || !menu) return;
  const radios = [...menu.querySelectorAll<HTMLInputElement>('input[name="palette"]')];
  const ids = radios.map((r) => r.value);

  const sync = () => {
    for (const r of radios) r.checked = r.value === root.dataset.palette;
  };
  sync();

  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
  const setOpen = (open: boolean, focusBack = false, silent = false) => {
    if (open === isOpen()) return;
    toggle.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
    if (!silent) uiSound(open ? 'open' : 'close');
    if (open) (radios.find((r) => r.checked) ?? radios[0])?.focus();
    else if (focusBack) toggle.focus();
  };

  toggle.addEventListener('click', () => setOpen(!isOpen()));
  // The menu sheet (menu.ts) closing takes the list with it.
  document.addEventListener(PALETTE_CLOSE_EVENT, () => setOpen(false, false, true));

  menu.addEventListener('change', (e) => {
    const value = (e.target as HTMLInputElement).value;
    if (!ids.includes(value) || value === root.dataset.palette) return;
    uiSound('select');
    const change = () => {
      root.dataset.palette = value;
      try {
        localStorage.setItem(PALETTE_KEY, value);
      } catch {
        /* storage blocked: the palette still applies to this page */
      }
    };
    // Arrowing through the list faster than the reveal: apply at once, never drop a choice.
    if (root.classList.contains('theme-vt')) change();
    else reveal(toggle, change);
  });

  // Enter or a click on the checked option confirms and closes the list.
  menu.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      setOpen(false, true);
    }
  });
  menu.addEventListener('click', (e) => {
    // A pointer click on an option (detail > 0; arrow keys fire clicks with detail 0).
    if (e.detail > 0 && (e.target as HTMLElement).closest('input')) setOpen(false, true);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) setOpen(false, true);
  });
  document.addEventListener('pointerdown', (e) => {
    const t = e.target as Node;
    if (isOpen() && !menu.contains(t) && !toggle.contains(t)) setOpen(false);
  });
  menu.addEventListener('focusout', (e) => {
    const next = e.relatedTarget as Node | null;
    if (next && !menu.contains(next) && next !== toggle) setOpen(false);
  });

  // Another tab changed the palette.
  addEventListener('storage', (e) => {
    if (e.key !== PALETTE_KEY || !e.newValue || !ids.includes(e.newValue)) return;
    root.dataset.palette = e.newValue;
    sync();
  });
};

init();

export {};
