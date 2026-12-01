/**
 * Command palette: a modal <dialog> with a search field and grouped results
 * (pages, projects, companies, technologies, certificates). Loaded on demand
 * by scripts/palette-trigger.ts; the index is a static JSON per language.
 * The page being viewed is never offered as a result.
 *
 * Accessibility: showModal() makes the page inert and keeps focus inside;
 * the field is a combobox that controls a listbox of link options
 * (aria-activedescendant), ↑/↓ move, Enter opens (Ctrl/⌘+Enter in a new
 * tab), Esc closes, and focus returns to whatever opened the palette. The
 * result count is announced.
 */
import type { SearchEntry, SearchGroup } from '../lib/search';
import '../styles/palette.css';
import { openModal, svgIcon } from './dom';

interface Index {
  groups: Record<SearchGroup, string>;
  items: SearchEntry[];
}

const ORDER: SearchGroup[] = ['pages', 'projects', 'companies', 'tech', 'certificates'];
const LIMIT = 6;

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

let indexPromise: Promise<Index> | undefined;

/** Cached once loaded; a failed fetch is forgotten, so the next open retries. */
const loadIndex = (url: string) =>
  (indexPromise ??= fetch(url, { credentials: 'same-origin' })
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<Index>;
    })
    .catch((err: unknown) => {
      indexPromise = undefined;
      throw err;
    }));

/** Higher is better; 0 = no match. Title prefix > word prefix > title substring > other fields. */
const score = (e: SearchEntry, q: string) => {
  const title = norm(e.t);
  if (title === q) return 100;
  if (title.startsWith(q)) return 80;
  if (title.split(/[\s·:/(),.-]+/).some((w) => w.startsWith(q))) return 60;
  if (title.includes(q)) return 40;
  const rest = norm(`${e.s} ${e.k ?? ''}`);
  if (rest.split(/[\s·:/(),.-]+/).some((w) => w.startsWith(q))) return 20;
  return rest.includes(q) ? 10 : 0;
};

const search = (items: SearchEntry[], query: string) => {
  const here = location.pathname;
  const candidates = items.filter((e) => e.u !== here);
  const words = norm(query.trim()).split(/\s+/).filter(Boolean);
  if (!words.length) return candidates.filter((e) => e.g === 'pages' || e.g === 'projects');
  return candidates
    .map((e) => ({ e, s: words.reduce((sum, w) => (sum < 0 ? sum : score(e, w) ? sum + score(e, w) : -1), 0) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.e);
};

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};

const kbd = (text: string) => el('kbd', '', text);

const build = (button: HTMLElement) => {
  const s = button.dataset;
  const d = el('dialog', 'palette');
  // Page scroll lock while open (global.css: html:has(dialog[open][data-lock])).
  d.dataset.lock = '';
  d.setAttribute('aria-labelledby', 'pal-title');

  const box = el('div', 'pal-box');
  const title = el('h2', 'visually-hidden', s.palTitle ?? '');
  title.id = 'pal-title';

  const field = el('div', 'pal-field');
  const input = el('input');
  Object.assign(input, { id: 'pal-input', type: 'text', autocomplete: 'off', spellcheck: false, placeholder: s.palPlaceholder ?? '' });
  for (const [k, v] of Object.entries({
    role: 'combobox',
    'aria-expanded': 'true',
    'aria-controls': 'pal-list',
    'aria-autocomplete': 'list',
    'aria-label': s.palTitle ?? '',
  }))
    input.setAttribute(k, v);
  const close = el('button', 'pal-close');
  close.type = 'button';
  close.setAttribute('aria-label', s.palClose ?? '');
  close.append(kbd('Esc'));
  field.append(svgIcon(['M15.8 15.8 20 20', 'M17.5 11a6.5 6.5 0 1 1-13 0a6.5 6.5 0 0 1 13 0Z'], { size: 20 }), input, close);

  const list = el('div', 'pal-list');
  list.id = 'pal-list';
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', s.palResults ?? '');
  const empty = el('p', 'pal-empty');
  empty.hidden = true;
  const status = el('p', 'visually-hidden');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');

  const hints = el('p', 'pal-hints');
  hints.setAttribute('aria-hidden', 'true');
  const hint = (keys: string[], text: string) => {
    const span = el('span');
    span.append(...keys.map(kbd), ` ${text}`);
    return span;
  };
  hints.append(hint(['↑', '↓'], s.palHintMove ?? ''), hint(['Enter'], s.palHintOpen ?? ''), hint(['Esc'], s.palHintClose ?? ''));

  box.append(title, field, list, empty, status, hints);
  d.append(box);

  let options: HTMLAnchorElement[] = [];
  let active = -1;
  let index: Index | undefined;

  const setActive = (i: number) => {
    if (!options.length) {
      active = -1;
      input.removeAttribute('aria-activedescendant');
      return;
    }
    active = (i + options.length) % options.length;
    options.forEach((o, j) => o.setAttribute('aria-selected', String(j === active)));
    input.setAttribute('aria-activedescendant', options[active]!.id);
    options[active]!.scrollIntoView({ block: 'nearest' });
  };

  const render = () => {
    if (!index) return;
    const found = search(index.items, input.value);
    list.replaceChildren();
    options = [];
    let n = 0;
    for (const g of ORDER) {
      const rows = found.filter((e) => e.g === g).slice(0, input.value.trim() ? LIMIT : 8);
      if (!rows.length) continue;
      const group = el('div');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-labelledby', `pal-g-${g}`);
      const head = el('div', 'pal-group', index.groups[g]);
      head.id = `pal-g-${g}`;
      head.setAttribute('role', 'presentation');
      group.append(head);
      for (const e of rows) {
        const a = el('a', 'pal-option');
        a.href = e.u;
        a.id = `pal-opt-${n++}`;
        a.setAttribute('role', 'option');
        a.setAttribute('aria-selected', 'false');
        a.tabIndex = -1;
        a.append(el('span', 'pal-title', e.t));
        if (e.s) a.append(el('span', 'pal-sub', e.s));
        group.append(a);
        options.push(a);
      }
      list.append(group);
    }
    empty.hidden = options.length > 0;
    empty.textContent = s.palNoResults ?? '';
    status.textContent = (options.length === 1 ? (s.palCountOne ?? '') : (s.palCount ?? '')).replace('{n}', String(options.length));
    setActive(0);
  };

  /** Loads the index if it is not there yet (again after a failure), then renders. */
  const ensureIndex = async () => {
    if (index) return render();
    empty.hidden = true;
    status.textContent = s.palLoading ?? '';
    try {
      index = await loadIndex(s.palIndex!);
      render();
    } catch {
      list.replaceChildren();
      options = [];
      setActive(-1);
      empty.hidden = false;
      empty.textContent = s.palError ?? '';
      status.textContent = s.palError ?? '';
    }
  };

  input.addEventListener('input', render);
  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(active + (e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      const target = options[active]!;
      if (e.ctrlKey || e.metaKey) {
        window.open(target.href, '_blank', 'noopener');
        return;
      }
      d.close();
      location.href = target.href;
    }
  });
  list.addEventListener('pointermove', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('.pal-option');
    if (a) {
      const i = options.indexOf(a);
      if (i !== active) setActive(i);
    }
  });
  // Clicking an option follows its link; keep the field focused meanwhile.
  list.addEventListener('pointerdown', (e) => e.preventDefault());
  close.addEventListener('click', () => d.close());
  // Click on the backdrop (outside the box) closes.
  d.addEventListener('click', (e) => {
    if (e.target === d) d.close();
  });

  document.body.append(d);
  return { d, input, ensureIndex };
};

let ui: ReturnType<typeof build> | undefined;

export const openPalette = (button: HTMLElement) => {
  ui ??= build(button);
  const { d, input, ensureIndex } = ui;
  if (d.open) {
    d.close();
    return;
  }
  input.value = '';
  // Focus goes back to what had it (Ctrl+K can be pressed anywhere), else to the search button.
  const active = document.activeElement;
  const back = active instanceof HTMLElement && active !== document.body ? active : button;
  openModal(d, () => back, 'search');
  input.focus();
  void ensureIndex();
};
