/**
 * Certificates in Formación: two filters that combine, topic (the "Por tema"
 * bars) and platform, both toggle buttons with aria-pressed and a "Todos" /
 * "Todas" reset. The visible count is a live region. Without JavaScript the
 * buttons stay disabled and every certificate is listed. The list is grouped
 * by technology; a group left without visible certificates is hidden.
 */
const root = document.querySelector<HTMLElement>('[data-cert-filters]');
const list = document.querySelector<HTMLElement>('[data-cert-list]');
const status = document.querySelector<HTMLElement>('[data-cert-status]');

if (root && list) {
  const topicButtons = [...root.querySelectorAll<HTMLButtonElement>('button[data-topic]')];
  const issuerButtons = [...root.querySelectorAll<HTMLButtonElement>('button[data-issuer]')];
  const items = [...list.querySelectorAll<HTMLElement>('li[data-issuer]')];
  // Technology groups: a group with no visible certificate is hidden with its heading.
  const groups = [...list.querySelectorAll<HTMLElement>('[data-cert-group]')].map((g) => ({
    el: g,
    items: [...g.querySelectorAll<HTMLElement>('li[data-issuer]')],
  }));
  const state = { topic: '', issuer: '' };

  const render = () => {
    topicButtons.forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.topic ?? '') === state.topic)));
    issuerButtons.forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.issuer ?? '') === state.issuer)));
    let shown = 0;
    for (const item of items) {
      item.hidden =
        (state.topic !== '' && item.dataset.topic !== state.topic) || (state.issuer !== '' && item.dataset.issuer !== state.issuer);
      if (!item.hidden) shown++;
    }
    for (const g of groups) g.el.hidden = g.items.every((i) => i.hidden);
    if (status) status.textContent = (status.dataset.of ?? '{n}').replace('{n}', String(shown)).replace('{total}', String(items.length));
  };

  // A second click on the active topic clears it, like the "Todos" button.
  topicButtons.forEach((b) => {
    b.disabled = false;
    b.addEventListener('click', () => {
      const topic = b.dataset.topic ?? '';
      state.topic = state.topic === topic ? '' : topic;
      render();
    });
  });
  issuerButtons.forEach((b) => {
    b.disabled = false;
    b.addEventListener('click', () => {
      state.issuer = b.dataset.issuer ?? '';
      render();
    });
  });
}

export {};