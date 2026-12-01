/** Assembles obfuscated email addresses and wires the copy button. */
import { uiSound } from './sound';
const rev = (s: string) => [...s].reverse().join('');

for (const box of document.querySelectorAll<HTMLElement>('[data-email]')) {
  const { u, d } = box.dataset;
  if (!u || !d) continue;
  const address = `${rev(u)}@${rev(d)}`;

  const link = box.querySelector<HTMLAnchorElement>('[data-address]');
  const text = box.querySelector<HTMLElement>('[data-text]');
  const copy = box.querySelector<HTMLButtonElement>('[data-copy]');
  const label = box.querySelector<HTMLElement>('[data-label]');
  const status = box.querySelector<HTMLElement>('[data-status]');

  if (link && text) {
    link.href = `mailto:${address}`;
    // The only break opportunity is before the @ (very narrow screens), never mid-word.
    text.replaceChildren(rev(u), document.createElement('wbr'), `@${rev(d)}`);
    link.hidden = false;
  }

  if (copy && label && status && navigator.clipboard) {
    const original = label.textContent ?? '';
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      let message = box.dataset.copied ?? '';
      try {
        await navigator.clipboard.writeText(address);
        uiSound('copy');
      } catch {
        message = box.dataset.failed ?? '';
      }
      label.textContent = message;
      status.textContent = message;
      window.setTimeout(() => {
        label.textContent = original;
        status.textContent = '';
      }, 2000);
    });
  }
}

export {};
