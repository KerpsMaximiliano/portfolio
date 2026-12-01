/**
 * Select-only combobox (WAI-ARIA 1.2 APG pattern) built on top of a native
 * <select>, which stays in the DOM as the source of truth: choosing an option
 * sets select.value and fires "change", so the rest of the page keeps
 * listening to the select. Without JavaScript the native select is used.
 *
 * Keyboard on the combobox: ↓/↑ open and move, Home/End first/last, Enter
 * (or Space) chooses, Esc closes without changes, Tab chooses and moves on,
 * printable characters jump to the next matching option (type-ahead).
 * Lists with more than SEARCH_MIN options get a search field in the popup
 * that filters the options; focus moves into it and ↓/↑/Enter/Esc keep
 * working there (aria-activedescendant on the field).
 * Disabled <option>s (e.g. a filter value with no results) stay listed with
 * aria-disabled="true" and reachable with the arrows, Home and End (so screen
 * readers announce them as unavailable, as the APG recommends), but they can't
 * be chosen and are skipped by type-ahead and when the list opens.
 * Dispatch "combobox:sync" on the select after changing its value, option
 * labels or disabled states.
 */
import { uiSound } from './sound';
import { svgIcon } from './dom';

const SEARCH_MIN = 10;

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

const chevron = () => svgIcon(['m6 9 6 6 6-6'], { size: 16, strokeWidth: 2, className: 'cb-chevron' });
const check = () => svgIcon(['m5 12.5 4.5 4.5L19 7.5'], { size: 16, strokeWidth: 2, className: 'cb-check' });

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, cls = '') => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
};

/** "Angular (12)" → label "Angular" + count "12", so the count can be styled. */
const splitCount = (text: string) => {
  const m = /^(.*) \((\d+)\)$/.exec(text.trim());
  return m ? { label: m[1]!, count: m[2]! } : { label: text.trim(), count: '' };
};

export const enhanceSelect = (select: HTMLSelectElement) => {
  const id = select.id;
  const label = document.querySelector<HTMLLabelElement>(`label[for="${id}"]`);
  if (!id || !label) return;
  const strings = select.dataset;
  const searchable = select.options.length > SEARCH_MIN;

  // The label now names the combobox; clicking it focuses the combobox.
  label.id ||= `${id}-label`;
  label.removeAttribute('for');

  const wrap = el('div', {}, 'cb');
  const trigger = el(
    'div',
    {
      role: 'combobox',
      id: `${id}-cb`,
      tabindex: '0',
      'aria-haspopup': 'listbox',
      'aria-expanded': 'false',
      'aria-controls': `${id}-lb`,
      'aria-labelledby': `${label.id} ${id}-cb-value`,
    },
    'cb-trigger',
  );
  const value = el('span', { id: `${id}-cb-value` }, 'cb-value');
  trigger.append(value);
  trigger.append(chevron());

  const popup = el('div', {}, 'cb-popup');
  popup.hidden = true;
  const listbox = el('ul', { role: 'listbox', id: `${id}-lb`, 'aria-labelledby': label.id, tabindex: '-1' }, 'cb-list');

  let search: HTMLInputElement | undefined;
  let status: HTMLElement | undefined;
  let empty: HTMLElement | undefined;
  if (searchable) {
    search = el(
      'input',
      {
        type: 'search',
        'aria-label': strings.cbSearchLabel ?? '',
        placeholder: strings.cbSearchPlaceholder ?? '',
        'aria-controls': `${id}-lb`,
        autocomplete: 'off',
        spellcheck: 'false',
      },
      'cb-search',
    ) as HTMLInputElement;
    empty = el('p', {}, 'cb-empty');
    empty.textContent = strings.cbNoResults ?? '';
    empty.hidden = true;
    status = el('p', { role: 'status', 'aria-live': 'polite' }, 'visually-hidden');
    popup.append(search);
  }
  popup.append(listbox);
  if (empty) popup.append(empty);
  if (status) popup.append(status);

  const options = [...select.options].map((o, i) => {
    const { label: text, count } = splitCount(o.text);
    const li = el('li', { role: 'option', id: `${id}-opt-${i}`, 'aria-selected': 'false' }, 'cb-option');
    li.dataset.value = o.value;
    li.append(check());
    const name = el('span', {}, 'cb-label');
    name.textContent = text;
    li.append(name);
    const c = el('span', {}, 'cb-count');
    c.textContent = count;
    c.hidden = !count;
    li.append(c);
    listbox.append(li);
    return { li, value: o.value, text, key: norm(text), count: c, label: name };
  });

  wrap.append(trigger, popup);
  select.after(wrap);
  select.hidden = true;
  select.tabIndex = -1;
  label.addEventListener('click', () => trigger.focus());

  let active = -1;

  /*
   * Scrolls only the listbox (scrollIntoView would also scroll the page and
   * honor page-level scroll margins), keeping the option fully visible below
   * the list's top edge, never under the search field.
   */
  const keepInView = (li: HTMLElement) => {
    const top = li.offsetTop - listbox.offsetTop;
    const bottom = top + li.offsetHeight;
    if (top < listbox.scrollTop) listbox.scrollTop = top;
    else if (bottom > listbox.scrollTop + listbox.clientHeight) listbox.scrollTop = bottom - listbox.clientHeight;
  };
  const isDisabled = (li: HTMLElement) => li.getAttribute('aria-disabled') === 'true';
  /** Options the arrows, Home and End can reach: not filtered out by the search (disabled ones included). */
  const visible = () => options.filter((o) => !o.li.hidden);
  /** Options that can be chosen: visible and not disabled (type-ahead and the initial active option). */
  const enabled = () => visible().filter((o) => !isDisabled(o.li));
  const isOpen = () => trigger.getAttribute('aria-expanded') === 'true';
  const focusHost = () => (search && !popup.hidden ? search : trigger);

  const setActive = (index: number) => {
    options.forEach((o, i) => o.li.classList.toggle('is-active', i === index));
    active = index;
    const host = focusHost();
    if (index < 0) {
      trigger.removeAttribute('aria-activedescendant');
      search?.removeAttribute('aria-activedescendant');
      return;
    }
    host.setAttribute('aria-activedescendant', options[index]!.li.id);
    keepInView(options[index]!.li);
  };

  const sync = () => {
    // Labels, counts and availability may change (faceted filters): re-read them from the select.
    options.forEach((o, i) => {
      const opt = select.options[i];
      if (!opt) return;
      const { label: text, count } = splitCount(opt.text);
      o.text = text;
      o.key = norm(text);
      o.label.textContent = text;
      o.count.textContent = count;
      o.count.hidden = !count;
      if (opt.disabled) o.li.setAttribute('aria-disabled', 'true');
      else o.li.removeAttribute('aria-disabled');
    });
    const current = options.findIndex((o) => o.value === select.value);
    options.forEach((o, i) => o.li.setAttribute('aria-selected', String(i === current)));
    value.textContent = options[Math.max(current, 0)]?.text ?? '';
    trigger.classList.toggle('has-value', select.value !== '');
  };

  const filter = (query: string) => {
    const q = norm(query.trim());
    for (const o of options) o.li.hidden = q !== '' && !o.key.includes(q);
    const shown = visible();
    if (empty) empty.hidden = options.some((o) => !o.li.hidden);
    if (status) status.textContent = ((shown.length === 1 && strings.cbResultsOne) || strings.cbResults || '{n}').replace('{n}', String(shown.length));
    const first = enabled()[0] ?? shown[0];
    setActive(first ? options.indexOf(first) : -1);
  };

  const open = (start: 'selected' | 'first' | 'last' = 'selected') => {
    if (!isOpen()) {
      uiSound('drop');
      popup.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      if (search) {
        search.value = '';
        filter('');
        search.focus();
      }
    }
    const shown = enabled();
    const selected = options.findIndex((o) => o.value === select.value);
    const index =
      start === 'first' ? options.indexOf(shown[0]!) : start === 'last' ? options.indexOf(shown.at(-1)!) : selected >= 0 ? selected : options.indexOf(shown[0]!);
    setActive(index);
  };

  const close = (refocus = true) => {
    if (!isOpen()) return;
    popup.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    setActive(-1);
    if (search) {
      search.value = '';
      for (const o of options) o.li.hidden = false;
    }
    if (refocus) trigger.focus();
  };

  const choose = (index: number, refocus = true) => {
    const o = options[index];
    if (o && isDisabled(o.li)) {
      // Not selectable: Enter/click do nothing; Tab still lets focus move on.
      if (!refocus) close(false);
      return;
    }
    if (o && o.value !== select.value) {
      select.value = o.value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    sync();
    close(refocus);
  };

  const move = (delta: number) => {
    const shown = visible();
    if (!shown.length) return;
    const pos = shown.findIndex((o) => options.indexOf(o) === active);
    const next = shown[Math.min(Math.max(pos + delta, 0), shown.length - 1)]!;
    setActive(options.indexOf(next));
  };

  // Type-ahead: repeated keystrokes within 500 ms build a prefix.
  let typed = '';
  let typedAt = 0;
  const typeahead = (char: string) => {
    const now = Date.now();
    typed = now - typedAt > 500 ? char : typed + char;
    typedAt = now;
    const q = norm(typed);
    const from = active < 0 ? 0 : active + (typed.length === 1 ? 1 : 0);
    const order = [...options.slice(from), ...options.slice(0, from)].filter((o) => enabled().includes(o));
    const hit = order.find((o) => o.key.startsWith(q));
    if (hit) setActive(options.indexOf(hit));
  };

  const isPrintable = (e: KeyboardEvent) => e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;

  trigger.addEventListener('keydown', (e) => {
    const openNow = isOpen();
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (!openNow) open();
        else if (e.altKey) break;
        else move(1);
        return;
      case 'ArrowUp':
        e.preventDefault();
        if (!openNow) open();
        else if (e.altKey) choose(active);
        else move(-1);
        return;
      case 'Home':
        e.preventDefault();
        if (!openNow) open('first');
        else setActive(options.indexOf(visible()[0]!));
        return;
      case 'End':
        e.preventDefault();
        if (!openNow) open('last');
        else setActive(options.indexOf(visible().at(-1)!));
        return;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (openNow) choose(active);
        else open();
        return;
      case 'Escape':
        if (openNow) {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
        return;
      case 'Tab':
        if (openNow) choose(active, false);
        return;
    }
    if (isPrintable(e)) {
      e.preventDefault();
      if (search) {
        open();
        search.value = e.key;
        filter(search.value);
      } else {
        if (!openNow) open();
        typeahead(e.key);
      }
    }
  });

  search?.addEventListener('input', () => filter(search!.value));
  search?.addEventListener('keydown', (e) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        move(1);
        return;
      case 'ArrowUp':
        e.preventDefault();
        move(-1);
        return;
      case 'Enter':
        e.preventDefault();
        if (active >= 0) choose(active);
        return;
      case 'Escape':
        e.preventDefault();
        e.stopPropagation();
        close();
        return;
      case 'Tab':
        // Like Tab on the combobox: choose the active option and let focus move on.
        if (active >= 0) choose(active, false);
        else close(false);
        return;
    }
  });

  trigger.addEventListener('click', () => (isOpen() ? close() : open()));
  // pointerdown + preventDefault keeps focus where it is while choosing with the mouse.
  listbox.addEventListener('pointerdown', (e) => e.preventDefault());
  listbox.addEventListener('click', (e) => {
    const li = (e.target as HTMLElement).closest<HTMLElement>('[role="option"]');
    if (li) choose(options.findIndex((o) => o.li === li));
  });
  listbox.addEventListener('pointermove', (e) => {
    const li = (e.target as HTMLElement).closest<HTMLElement>('[role="option"]');
    if (li && !isDisabled(li)) {
      const i = options.findIndex((o) => o.li === li);
      if (i !== active) options.forEach((o, j) => o.li.classList.toggle('is-active', j === i));
      active = i;
      focusHost().setAttribute('aria-activedescendant', li.id);
    }
  });
  document.addEventListener('pointerdown', (e) => {
    if (isOpen() && !wrap.contains(e.target as Node)) close(false);
  });
  wrap.addEventListener('focusout', (e) => {
    if (isOpen() && !wrap.contains(e.relatedTarget as Node | null)) close(false);
  });

  // Other scripts change select.value (reset, URL state) and announce it with this event.
  select.addEventListener('combobox:sync', sync);
  sync();
};
