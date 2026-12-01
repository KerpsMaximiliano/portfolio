/**
 * Scroll position across back/forward and reload, measured against content.
 *
 * Sections below the first screen skip rendering until seen (global.css), so
 * a section never scrolled through (a jump with End or a #link) keeps a
 * placeholder height. Back/forward and reload render every section at its
 * real height (html.cv-off, Layout head script), so the pixel offset the
 * browser restores can point at different content. On leaving, the position
 * is saved as "section n, this far into it"; on return, it is restored from
 * that, once the page has its real heights.
 */
const KEY = `scroll-anchor:${location.pathname}`;
const sections = () => [...document.querySelectorAll<HTMLElement>('main > section')];

addEventListener('pagehide', () => {
  try {
    if (scrollY <= 0) {
      sessionStorage.removeItem(KEY);
      return;
    }
    const list = sections();
    const i = list.findIndex((s) => s.getBoundingClientRect().bottom > 0);
    if (i < 0) return;
    sessionStorage.setItem(KEY, JSON.stringify({ i, offset: -list[i]!.getBoundingClientRect().top }));
  } catch {
    /* storage blocked: the browser's own restoration applies */
  }
});

if (document.documentElement.classList.contains('cv-off')) {
  addEventListener('pageshow', () => {
    try {
      const saved = sessionStorage.getItem(KEY);
      sessionStorage.removeItem(KEY);
      if (!saved) return;
      const { i, offset } = JSON.parse(saved) as { i: number; offset: number };
      const section = sections()[i];
      if (!section) return;
      requestAnimationFrame(() => {
        scrollTo({ top: section.getBoundingClientRect().top + scrollY + offset, behavior: 'instant' });
      });
    } catch {
      /* storage blocked or bad data: keep the browser's restoration */
    }
  });
}

export {};
