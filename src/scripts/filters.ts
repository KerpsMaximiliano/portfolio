/**
 * Project filters. Progressive enhancement: without JS every project is
 * listed and the filter bar stays hidden. State lives in the URL query
 * (?tech=angular&company=freelance&industry=fashion) so filtered views can be shared.
 */
import { uiSound } from './sound';

const bar = document.querySelector<HTMLElement>('[data-filters]');
const items = [...document.querySelectorAll<HTMLElement>('[data-item]')];
const count = document.querySelector<HTMLElement>('[data-count]');
const empty = document.querySelector<HTMLElement>('[data-empty]');

if (bar && items.length && count) {
  const selects = [...bar.querySelectorAll<HTMLSelectElement>('select[data-key]')];
  const reset = bar.querySelector<HTMLButtonElement>('[data-reset]');

  const cards = new Map(items.map((item) => [item, item.querySelector<HTMLElement>('[data-tech]')?.dataset ?? {}]));
  // data-tech is a space-separated list of tech ids; the other keys hold a single value.
  const matches = (item: HTMLElement, key: string, value: string) => {
    const data = cards.get(item)!;
    return key === 'tech' ? (data.tech ?? '').split(' ').includes(value) : data[key] === value;
  };

  /*
   * Faceted options: each option's count is the number of projects it would
   * show combined with the OTHER active filters. Options with no results are
   * disabled (still listed, with a count of 0), so no order of choices can
   * lead to an empty list.
   */
  const refreshOptions = (active: (readonly [string, string])[]) => {
    for (const s of selects) {
      const key = s.dataset.key!;
      const pool = items.filter((item) => active.every(([k, v]) => k === key || matches(item, k, v)));
      for (const o of s.options) {
        if (!o.value) continue;
        const n = pool.filter((item) => matches(item, key, o.value)).length;
        o.text = `${o.dataset.name} (${n})`;
        o.disabled = n === 0 && o.value !== s.value;
      }
      // Lets the custom combobox (scripts/combobox.ts) refresh labels, counts and states.
      s.dispatchEvent(new Event('combobox:sync'));
    }
  };

  const apply = (push: boolean) => {
    const active = selects.filter((s) => s.value).map((s) => [s.dataset.key!, s.value] as const);
    let shown = 0;
    for (const item of items) {
      const match = active.every(([key, value]) => matches(item, key, value));
      item.hidden = !match;
      if (match) shown++;
    }
    refreshOptions(active);
    count.textContent = (shown === 1 ? count.dataset.one : count.dataset.many)!.replace(/\d+/, String(shown));
    if (empty) empty.hidden = shown > 0;
    if (reset) reset.disabled = active.length === 0;

    if (push) {
      const url = new URL(location.href);
      selects.forEach((s) => (s.value ? url.searchParams.set(s.dataset.key!, s.value) : url.searchParams.delete(s.dataset.key!)));
      history.replaceState(null, '', url);
    }
  };

  // Restore state from the URL, ignoring unknown values.
  const params = new URLSearchParams(location.search);
  for (const s of selects) {
    const v = params.get(s.dataset.key!);
    if (v && [...s.options].some((o) => o.value === v)) s.value = v;
  }

  selects.forEach((s) =>
    s.addEventListener('change', () => {
      apply(true);
      uiSound(s.value ? 'filter' : 'clear');
    }),
  );
  reset?.addEventListener('click', () => {
    selects.forEach((s) => (s.value = ''));
    apply(true);
    uiSound('reset');
    // The reset button is now disabled: move focus to the first filter.
    (bar.querySelector<HTMLElement>('[role="combobox"]') ?? selects[0])?.focus();
  });

  bar.hidden = false;
  apply(false);
}

export {};
