/** Small DOM helpers shared by the enhancement scripts. */
import { uiSound, type SoundName } from './sound';

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * A decorative 24×24 stroke icon, like components/Icon.astro, from path data.
 * Built with DOM APIs (no innerHTML).
 */
export const svgIcon = (paths: readonly string[], { size = 18, className = '', strokeWidth = 1.75 } = {}) => {
  const svg = document.createElementNS(SVG_NS, 'svg');
  const attrs: Record<string, string> = {
    viewBox: '0 0 24 24',
    width: String(size),
    height: String(size),
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': String(strokeWidth),
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
    focusable: 'false',
  };
  for (const [k, v] of Object.entries(attrs)) svg.setAttribute(k, v);
  if (className) svg.setAttribute('class', className);
  for (const d of paths) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    svg.append(path);
  }
  return svg;
};

/**
 * Opens a modal dialog (page inert, focus kept inside) with the open sound.
 * On close it plays the close sound and returns focus to `returnTo()` or, by
 * default, to whatever had focus before opening.
 */
export const openModal = (
  dialog: HTMLDialogElement,
  returnTo?: () => HTMLElement | null | undefined,
  sound: SoundName = 'open',
) => {
  const active = document.activeElement;
  const before = active instanceof HTMLElement && active !== document.body ? active : null;
  dialog.addEventListener(
    'close',
    () => {
      uiSound('close');
      (returnTo?.() ?? before)?.focus({ preventScroll: true });
    },
    { once: true },
  );
  dialog.showModal();
  uiSound(sound);
};
