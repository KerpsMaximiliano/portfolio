/**
 * Experience page: while the positions scroll past, the one crossing the
 * reading line is highlighted in the timeline and in the sticky index next
 * to it (aria-current), and the index progress line follows. Without
 * JavaScript the index is a plain list of in-page links.
 */
const items = [...document.querySelectorAll<HTMLElement>('[data-tl-item]')];
const index = document.querySelector<HTMLElement>('[data-tl-index]');

if (items.length && index && 'IntersectionObserver' in window) {
  const links = new Map<string, HTMLAnchorElement>();
  index.querySelectorAll<HTMLAnchorElement>('[data-tl-link]').forEach((a) => links.set(a.dataset.tlLink!, a));

  const activate = (id: string) => {
    items.forEach((it, i) => {
      const on = it.dataset.tlItem === id;
      it.classList.toggle('is-active', on);
      if (on) index.style.setProperty('--progress', String((i + 1) / items.length));
    });
    links.forEach((a, key) => (key === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  };

  // The reading line sits a bit above the middle of the viewport.
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) if (entry.isIntersecting) activate((entry.target as HTMLElement).dataset.tlItem!);
    },
    { rootMargin: '-40% 0px -55% 0px' },
  );
  items.forEach((it) => io.observe(it));
  index.classList.add('is-tracking');
}

export {};
