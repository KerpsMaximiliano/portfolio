/**
 * One-shot entrances. Elements marked .reveal fade in rising a few pixels the
 * first time they are clearly inside the viewport, then stay revealed for
 * good: scrolling back up, "back to top" or a fast fling never hides them.
 *
 * - Content is never hidden without this script: the `rv` class on <html>,
 *   which hides the elements still waiting, is only set by this script.
 * - Elements already on the first screen (or above it: a restored scroll, a
 *   #hash) are revealed at once without animating, before `rv` is set, so
 *   nothing on the first screen ever flashes.
 * - Reading order: the elements revealed together are staggered top to
 *   bottom, then left to right (--rv-d), whatever their order in the DOM or
 *   the number of grid columns.
 * - A reveal waits until the element is REVEAL_MARGIN above the bottom edge,
 *   so even a slow scroll shows it happen. At the very end of the page (where
 *   the last elements may never get that far up) everything left is revealed.
 * - [data-reveal="deep"] (before/after bars) also get `.deep` once DEEP_RATIO
 *   of them, or DEEP_RATIO of the viewport height, is visible, which starts
 *   their bar animation where it can be seen. Printing shows every bar final.
 * - Reduced motion: nothing is hidden or animated (CSS).
 * - Sections below the first screen are skipped by the browser until they come
 *   near (content-visibility: auto, global.css). Measuring an element inside
 *   one would force its layout, so positions are first checked on the section
 *   (always laid out, at its placeholder size) and only then on the element.
 */
const REVEAL_MARGIN = '0px 0px -12% 0px';
const DEEP_RATIO = 0.6;
/** Elements whose top is within this distance count as one row. */
const ROW_TOLERANCE_PX = 24;
const STAGGER_MS = 80;
const MAX_STEPS = 6;

const root = document.documentElement;
const items = [...document.querySelectorAll<HTMLElement>('.reveal')];
const deep = [...document.querySelectorAll<HTMLElement>('[data-reveal="deep"]')];
const pending = new Set<HTMLElement>();
const pendingDeep = new Set<HTMLElement>(deep);

/** The page section holding an element (laid out even while its content is skipped). */
const sectionOf = (el: HTMLElement) => el.closest<HTMLElement>('main > section') ?? el;

/** Whether an element's section overlaps the viewport, without measuring inside it. */
const sectionInView = (el: HTMLElement) => {
  const r = sectionOf(el).getBoundingClientRect();
  return r.bottom > 0 && r.top < innerHeight;
};

/** Sorts top to bottom (rows within ROW_TOLERANCE_PX), then left to right. */
const readingOrder = (els: HTMLElement[]) =>
  els
    .map((el) => ({ el, r: el.getBoundingClientRect() }))
    .sort((a, b) => (Math.abs(a.r.top - b.r.top) > ROW_TOLERANCE_PX ? a.r.top - b.r.top : a.r.left - b.r.left))
    .map((x) => x.el);

let batch = 0;

const show = (el: HTMLElement, delay: number | null) => {
  pending.delete(el);
  el.classList.add('in');
  if (delay === null) return;
  el.style.setProperty('--rv-d', `${delay}ms`);
  // Test hook: which reveal batch it entered with (the stagger restarts per
  // batch), so tests/behavior.spec.ts can check reading order within a batch.
  el.dataset.rvBatch = String(batch);
  el.classList.add('in-anim');
};

const deepen = (el: HTMLElement) => {
  pendingDeep.delete(el);
  el.classList.add('deep');
};

/* ---------- Safety net ---------- */

/*
 * Entrances start hidden (fill-mode `both`), so an animation the browser
 * leaves stalled (a background tab, a bfcache restore) would keep its element
 * invisible. SETTLE_MS after the last scroll, reveal or page show, any
 * entrance animation that should have ended long ago (start delay + duration
 * + STALL_GRACE_MS) but has not, or sits paused or idle, is jumped to its end.
 * Only the entrance keyframes are touched: never hover transitions.
 */
const ENTRANCE_NAMES = new Set(['reveal', 'enter', 'hero-rise', 'shrink', 'step-in']);
const SETTLE_MS = 2500;
const STALL_GRACE_MS = 500;
let timer = 0;

const stalled = (a: Animation) => {
  if (a.playState === 'finished') return false;
  if (a.playState === 'paused' || a.playState === 'idle') return true;
  const t = a.effect?.getComputedTiming();
  if (!t || typeof t.endTime !== 'number' || !Number.isFinite(t.endTime)) return false;
  const now = typeof a.currentTime === 'number' ? a.currentTime : 0;
  return now > t.endTime + STALL_GRACE_MS;
};

const settle = () => {
  for (const a of document.getAnimations()) {
    if (!(a instanceof CSSAnimation) || !ENTRANCE_NAMES.has(a.animationName)) continue;
    if (!stalled(a)) continue;
    try {
      a.finish();
    } catch {
      /* infinite or detached animation: leave it */
    }
  }
  // A metric whose card already entered but never reached the deep ratio
  // (taller than the viewport, say) still ends with its final bar.
  for (const el of pendingDeep) if (el.classList.contains('in')) deepen(el);
};

const settleSoon = () => {
  clearTimeout(timer);
  timer = window.setTimeout(settle, SETTLE_MS);
};

/* ---------- Clean up finished entrances ---------- */

/*
 * Once an entrance ends, its animation is removed (class dropped), so the
 * element is plain static content again. Chromium can otherwise keep showing
 * a composited layer's first, invisible frame after the animation finished
 * (computed opacity 1, nothing painted): the style change forces a repaint.
 */
document.addEventListener(
  'animationend',
  (e) => {
    const el = e.target as HTMLElement;
    if (e.animationName === 'reveal' && el.classList.contains('in-anim')) el.classList.remove('in-anim');
    else if ((e.animationName === 'enter' || e.animationName === 'hero-rise') && el.matches('.enter, .rise')) el.classList.add('entered');
    else if (e.animationName === 'shrink') el.closest('.metric')?.classList.add('settled');
  },
  true,
);

/* ---------- Observers ---------- */

const atEnd = () => scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;

/** At the bottom of the page: whatever is still waiting will not get further up. */
const flushAtEnd = () => {
  if (!pending.size || !atEnd()) return;
  batch++;
  readingOrder([...pending].filter((el) => el.getClientRects().length)).forEach((el, k) =>
    show(el, Math.min(k, MAX_STEPS) * STAGGER_MS),
  );
  settleSoon();
};

/**
 * A bar card taller than the viewport can sit between two observer
 * thresholds while it fills the screen: re-check the visible height on scroll
 * so it starts while seen, without waiting for the safety net.
 */
const deepenTall = () => {
  for (const el of pendingDeep) {
    if (!sectionInView(el)) continue;
    const r = el.getBoundingClientRect();
    const seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    if (r.height > 0 && seen >= innerHeight * DEEP_RATIO) deepen(el);
  }
};

/** Layout reads (scrollHeight, rects) once per frame, not per scroll event. */
let frame = 0;
/**
 * Elements in sections already above the viewport are revealed at once,
 * without animating: a #link or a jump (End, a rail link) lands past them,
 * and a skipped section never reports them as passed. Compared by section
 * position, never by measuring inside a skipped section.
 */
const revealAbove = () => {
  if (!pending.size) return;
  const above = new Map<HTMLElement, boolean>();
  for (const el of [...pending]) {
    const section = sectionOf(el);
    let past = above.get(section);
    if (past === undefined) above.set(section, (past = section.getBoundingClientRect().bottom <= 0));
    if (past) show(el, null);
  }
};

const onScrollFrame = () => {
  frame = 0;
  revealAbove();
  flushAtEnd();
  if (pendingDeep.size) deepenTall();
};
const scheduleScrollCheck = () => {
  if (!frame) frame = requestAnimationFrame(onScrollFrame);
};

if ('IntersectionObserver' in window) {
  const firstScreen = innerHeight;
  const sectionTop = new Map<HTMLElement, number>();
  for (const el of items) {
    const section = sectionOf(el);
    let top = sectionTop.get(section);
    if (top === undefined) sectionTop.set(section, (top = section.getBoundingClientRect().top));
    // A section starting below the first screen: none of its elements are on it.
    if (top < firstScreen && el.getBoundingClientRect().top < firstScreen) el.classList.add('in');
    else pending.add(el);
  }
  root.classList.add('rv');

  const io = new IntersectionObserver(
    (entries) => {
      const visible: HTMLElement[] = [];
      for (const e of entries) {
        const el = e.target as HTMLElement;
        if (!pending.has(el)) {
          io.unobserve(el);
          continue;
        }
        if (e.isIntersecting) visible.push(el);
        // Skipped past during a fast scroll or a jump: shown, nobody watched it arrive.
        else if (e.rootBounds && e.boundingClientRect.bottom < e.rootBounds.top) show(el, null);
        else continue;
        io.unobserve(el);
      }
      batch++;
      readingOrder(visible).forEach((el, k) => show(el, Math.min(k, MAX_STEPS) * STAGGER_MS));
      settleSoon();
    },
    { rootMargin: REVEAL_MARGIN },
  );
  pending.forEach((el) => io.observe(el));

  const deepIo = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const tallEnough = e.intersectionRect.height >= innerHeight * DEEP_RATIO;
        if (!e.isIntersecting || (e.intersectionRatio < DEEP_RATIO && !tallEnough)) continue;
        deepen(e.target as HTMLElement);
        deepIo.unobserve(e.target);
      }
      settleSoon();
    },
    { threshold: [0, 0.2, 0.4, DEEP_RATIO, 0.8, 1] },
  );
  deep.forEach((el) => deepIo.observe(el));

  addEventListener('scroll', scheduleScrollCheck, { passive: true });
  // Landing on a #hash, or jumping to one: the browser scrolls after this runs.
  addEventListener('load', scheduleScrollCheck);
  addEventListener('hashchange', scheduleScrollCheck);
  addEventListener('scrollend', scheduleScrollCheck);
  addEventListener('resize', scheduleScrollCheck);
} else {
  deep.forEach(deepen);
}

addEventListener('beforeprint', () => {
  pending.forEach((el) => show(el, null));
  pendingDeep.forEach(deepen);
});

settleSoon();
addEventListener('pageshow', settleSoon);
addEventListener('scroll', settleSoon, { passive: true });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') settleSoon();
});
