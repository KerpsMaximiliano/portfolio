/** Screenshot strip controls and the full-viewport viewer. */
import { openModal } from './dom';

for (const root of document.querySelectorAll<HTMLElement>('[data-gallery]')) {
  const track = root.querySelector<HTMLElement>('[data-track]');
  const dialog = root.querySelector<HTMLDialogElement>('[data-dialog]');
  const counter = root.querySelector<HTMLElement>('[data-counter]');
  const thumbs = [...root.querySelectorAll<HTMLButtonElement>('[data-open]')];
  const slides = [...root.querySelectorAll<HTMLElement>('[data-slide]')];
  const lbCount = root.querySelector<HTMLElement>('[data-lb-count]');
  const live = root.querySelector<HTMLElement>('[data-live]');
  if (!track || !dialog || !thumbs.length) continue;
  const total = slides.length;

  /* ---- Strip ---- */
  const step = () => {
    const first = track.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return (first?.offsetWidth ?? track.clientWidth) + gap;
  };
  const scrollBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-scroll]')];
  const updateStrip = () => {
    const i = Math.round(track.scrollLeft / step());
    if (counter) counter.textContent = `${Math.min(i + 1, total)} / ${total}`;
    const max = track.scrollWidth - track.clientWidth - 2;
    scrollBtns.forEach((b) => (b.disabled = Number(b.dataset.scroll) < 0 ? track.scrollLeft <= 2 : track.scrollLeft >= max));
  };
  scrollBtns.forEach((b) => b.addEventListener('click', () => track.scrollBy({ left: Number(b.dataset.scroll) * step() })));
  track.addEventListener('scroll', updateStrip, { passive: true });
  updateStrip();

  /* ---- Viewer ---- */
  let current = 0;

  const show = (i: number, dir = 1) => {
    current = (i + total) % total;
    slides.forEach((s, n) => {
      const on = n === current;
      // Outgoing slide leaves in the opposite direction of travel.
      s.style.setProperty('--dir', String(on ? dir : -dir));
      s.classList.toggle('is-current', on);
      if (on) s.querySelector('img')?.setAttribute('loading', 'eager');
    });
    if (lbCount) lbCount.textContent = `${current + 1} / ${total}`;
    if (live) live.textContent = (live.dataset.template ?? '').replace(/\b0\b/, String(current + 1));
  };

  thumbs.forEach((thumb, i) => {
    thumb.disabled = false; // enhanced: thumbnails become buttons only with JS
    thumb.addEventListener('click', () => {
      show(i);
      // Focus returns to the thumbnail of the image being viewed, scrolled into view.
      openModal(dialog, () => {
        const thumb = thumbs[current];
        thumb?.scrollIntoView({ block: 'nearest', inline: 'start' });
        return thumb;
      });
    });
  });

  for (const btn of dialog.querySelectorAll<HTMLButtonElement>('[data-step]')) {
    btn.addEventListener('click', () => show(current + Number(btn.dataset.step), Number(btn.dataset.step)));
  }
  dialog.querySelector('[data-close]')?.addEventListener('click', () => dialog.close());

  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(current + 1, 1);
    else if (e.key === 'ArrowLeft') show(current - 1, -1);
  });

  // Swipe on touch screens.
  const stage = dialog.querySelector<HTMLElement>('[data-stage]');
  let startX: number | null = null;
  stage?.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') startX = e.clientX;
  });
  stage?.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
}

export {};
