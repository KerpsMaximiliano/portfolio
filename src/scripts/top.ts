/**
 * "Back to top" buttons ([data-top]): the footer one and, on desktop, a
 * floating one ([data-top-float]) shown once the reader is past TOP_AFTER of
 * the page and hidden while the footer (with its own button) is on screen.
 * Scrolls smoothly unless reduced motion is on, then moves focus to <main>
 * without scrolling again, so keyboard users land at the start.
 */
const TOP_AFTER = 0.3;

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const main = document.getElementById('main');

const toTop = () => {
  scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' });
  main?.focus({ preventScroll: true });
};

document.querySelectorAll<HTMLButtonElement>('[data-top]').forEach((b) => b.addEventListener('click', toTop));

const float = document.querySelector<HTMLButtonElement>('[data-top-float]');
const footer = document.querySelector<HTMLElement>('.site-footer');

if (float) {
  float.hidden = false;
  let footerInView = false;
  let frame = 0;

  const update = () => {
    frame = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    const past = max > 0 && scrollY / max >= TOP_AFTER;
    const show = past && !footerInView;
    float.classList.toggle('shown', show);
    // Out of the tab order and the accessibility tree while it is not shown.
    float.inert = !show;
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  if (footer && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      footerInView = Boolean(e?.isIntersecting);
      schedule();
    }).observe(footer);
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  // At the top of the page it is hidden anyway: no layout read while the page
  // loads. A restored scroll position is checked on the next frame.
  if (scrollY > 0) schedule();
  else float.inert = true;
}

export {};
