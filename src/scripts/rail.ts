/**
 * Marks the section currently in view on the section rail
 * (aria-current="location"). Observers only: no scroll listeners and no
 * layout reads while scrolling. The rail links are plain anchors; the
 * browser does the scrolling.
 *
 * - Current = the section crossing a thin line at 30% of the viewport height:
 *   low enough to be past the header, high enough that a section landing right
 *   under the header is current even when it is short.
 * - At the very end of the page the last section may never reach that band:
 *   once the end is visible, the last section that is on screen wins.
 * - A section with the `hidden` attribute (filtered out) hides its rail entry.
 * - The rail is fixed at mid-height; when the footer scrolls in, it is pushed
 *   up so it always stops just above the footer instead of overlapping it. The
 *   scroll listener exists only while the footer is on screen (one rect read
 *   and one compositor-only `translate` write per frame).
 */
/** Space kept between the rail and the footer when the page ends, in px. */
const FOOTER_CLEARANCE_PX = 16;
const rail = document.querySelector<HTMLElement>('[data-rail]');

if (rail && 'IntersectionObserver' in window) {
  const links = new Map<string, HTMLAnchorElement>();
  rail.querySelectorAll<HTMLAnchorElement>('[data-rail-item]').forEach((a) => links.set(a.dataset.railItem!, a));
  const sections = [...links.keys()]
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => el !== null);

  let current = '';
  const setCurrent = (id: string) => {
    if (id === current) return;
    current = id;
    links.forEach((a, key) => (key === id ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
  };

  const inBand = new Set<string>();
  let atEnd = false;
  const update = () => {
    if (atEnd) {
      const visible = sections.filter((s) => s.getBoundingClientRect().top < innerHeight);
      const last = visible.at(-1);
      if (last && last === sections.at(-1)) return setCurrent(last.id);
    }
    const hit = sections.findLast((s) => inBand.has(s.id));
    if (hit) setCurrent(hit.id);
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) inBand.add(e.target.id);
        else inBand.delete(e.target.id);
      }
      update();
    },
    { rootMargin: '-30% 0px -69% 0px' },
  );
  sections.forEach((s) => io.observe(s));

  // A section hidden by a filter (e.g. a certificate group in Formación) hides its rail entry too.
  // Only the sections are observed (never the rail itself, which this writes to), and only changes are written.
  const syncHidden = () =>
    sections.forEach((s) => {
      const item = links.get(s.id)!.closest('li')!;
      if (item.hidden !== s.hidden) item.hidden = s.hidden;
    });
  const hiddenObserver = new MutationObserver(syncHidden);
  sections.forEach((s) => hiddenObserver.observe(s, { attributeFilter: ['hidden'] }));
  syncHidden();

  // The end of the page: the footer's last pixel row.
  const footer = document.querySelector('.site-footer');
  if (footer) {
    const end = new IntersectionObserver(
      ([e]) => {
        atEnd = Boolean(e?.isIntersecting);
        update();
      },
      { rootMargin: '0px 0px 2px 0px', threshold: 0.98 },
    );
    end.observe(footer);

    let frame = 0;
    let lift = 0;
    const setLift = (px: number) => {
      if (px === lift) return;
      lift = px;
      if (px) rail.style.setProperty('--rail-lift', `${px}px`);
      else rail.style.removeProperty('--rail-lift');
    };
    const clamp = () => {
      frame = 0;
      // Reads first, then one write: the rail's resting bottom is its current bottom minus the lift.
      const overlap = rail.getBoundingClientRect().bottom - lift + FOOTER_CLEARANCE_PX - footer.getBoundingClientRect().top;
      setLift(overlap > 0 ? -Math.ceil(overlap) : 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(clamp);
    };
    new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) {
        addEventListener('scroll', onScroll, { passive: true });
        addEventListener('resize', onScroll, { passive: true });
        onScroll();
      } else {
        removeEventListener('scroll', onScroll);
        removeEventListener('resize', onScroll);
        setLift(0);
      }
    }).observe(footer);
  }
}

export {};
