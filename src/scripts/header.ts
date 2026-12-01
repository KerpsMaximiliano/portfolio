/**
 * Header helpers:
 * - Keeps --header-h equal to the real header height (text zoom, wrapping),
 *   so anchors (scroll-padding-top) land right under it. A ResizeObserver,
 *   not a scroll or resize listener: it only runs when the header changes.
 * - Esc dismisses the header tooltips (WCAG 1.4.13), until the pointer or
 *   focus leaves the control.
 */
const header = document.querySelector<HTMLElement>('.site-header');

if (header && 'ResizeObserver' in window) {
  const root = document.documentElement;
  // The observer reports the size on its first callback too, so there is no
  // eager read at load (no forced layout); borderBoxSize avoids reading layout at all.
  new ResizeObserver(([entry]) => {
    const h = entry?.borderBoxSize?.[0]?.blockSize;
    if (h) root.style.setProperty('--header-h', `${h}px`);
  }).observe(header);
}

for (const el of document.querySelectorAll<HTMLElement>('.has-tip')) {
  const reset = () => el.classList.remove('tip-off');
  el.addEventListener('mouseleave', reset);
  el.addEventListener('blur', reset);
}

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  document.querySelectorAll('.has-tip').forEach((el) => el.classList.add('tip-off'));
});

export {};
