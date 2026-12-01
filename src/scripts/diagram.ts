/**
 * Interactive architecture diagram: hover, focus or click a component to
 * show the decision behind it. Content comes from the server-rendered
 * "all decisions" list, so there is a single source of text.
 *
 * Wide screens (72rem+): a side panel next to the diagram. Narrower ones: a
 * click or tap opens the decision in a bottom sheet (a native modal dialog),
 * so it never lands off screen under the diagram. The dialog brings focus
 * handling, Esc and the inert page; this script adds the tap outside, the
 * scroll lock and the way back to the component.
 */
import { uiSound } from './sound';

const narrow = matchMedia('(max-width: 71.99rem)');
const root = document.documentElement;

for (const figure of document.querySelectorAll<HTMLElement>('[data-diagram]')) {
  const detail = figure.querySelector<HTMLElement>('[data-detail]');
  const nodes = [...figure.querySelectorAll<HTMLButtonElement>('[data-node]')];
  if (!detail || !nodes.length) continue;

  const sheet = figure.querySelector<HTMLDialogElement>('[data-sheet]');
  // Both views show the same three fields: the side panel and the sheet.
  const views = [detail, sheet].filter((v): v is HTMLElement => v !== null);
  let opener: HTMLButtonElement | null = null;

  const select = (btn: HTMLButtonElement) => {
    const id = btn.dataset.node;
    const source = figure.querySelector<HTMLElement>(`[data-decision="${id}"]`);
    if (!source) return;
    nodes.forEach((n) => n.setAttribute('aria-pressed', String(n === btn)));
    const text = {
      name: source.querySelector('[data-d-src-name]')?.textContent?.trim() ?? '',
      tech: source.querySelector('[data-d-src-tech]')?.textContent?.trim() ?? '',
      why: source.querySelector('[data-why]')?.textContent ?? '',
    };
    for (const v of views) {
      const set = (sel: string, value: string) => {
        const el = v.querySelector<HTMLElement>(sel);
        if (el) el.textContent = value;
      };
      set('[data-d-name]', text.name);
      set('[data-d-tech]', text.tech);
      set('[data-d-why]', text.why);
    }
  };

  if (sheet) {
    sheet.addEventListener('close', () => {
      root.classList.remove('scroll-lock');
      uiSound('close');
      opener?.focus();
      opener = null;
    });
    sheet.querySelector('[data-sheet-close]')?.addEventListener('click', () => sheet.close());
    // A tap on the backdrop: the press and the release both land on the dialog
    // itself, outside its body. A text selection dragged out of the body ends
    // with a click on the dialog too, but it started inside: that one stays open.
    let pressedOnBackdrop = false;
    sheet.addEventListener('pointerdown', (e) => {
      pressedOnBackdrop = e.target === sheet;
    });
    sheet.addEventListener('click', (e) => {
      if (e.target === sheet && pressedOnBackdrop) sheet.close();
      pressedOnBackdrop = false;
    });
  }

  const openSheet = (btn: HTMLButtonElement) => {
    if (!sheet || sheet.open) return;
    // Lock only once the dialog is really open: a failed showModal() must not
    // leave the page unscrollable. Invariant: html.scroll-lock has a single
    // owner at a time. The menu sheet (menu.ts) and this dialog never coexist:
    // the modal dialog makes the header (and its menu button) inert, and the
    // menu closes before anything in the page can be clicked.
    try {
      sheet.showModal();
    } catch {
      return;
    }
    opener = btn;
    root.classList.add('scroll-lock');
  };

  nodes.forEach((btn) => {
    btn.disabled = false;
    // Sound on click only: focus and hover select silently.
    btn.addEventListener('click', () => {
      select(btn);
      uiSound('select');
      if (narrow.matches) openSheet(btn);
    });
    btn.addEventListener('focus', () => select(btn));
    btn.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') select(btn);
    });
  });

  // With the panel live, the full list becomes a secondary disclosure.
  detail.hidden = false;

  // Widened past the breakpoint with the sheet open: the side panel takes over.
  narrow.addEventListener('change', () => {
    if (!narrow.matches && sheet?.open) sheet.close();
  });
}

export {};
