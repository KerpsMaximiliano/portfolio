/**
 * Opt-in UI sounds: the header on/off toggle and the event bridge.
 *
 * Other scripts stay decoupled: they call `uiSound(name)`, which only
 * dispatches a `ui:sound` event. When sounds are off (the default) nothing
 * else happens. When they are on, the synthesizer (scripts/synth.ts) is
 * imported on first use and an AudioContext is created then, always inside
 * a user gesture: sounds are only requested by clicks and key presses, never
 * on load, hover, scroll, focus or typing. One fixed, modest gain.
 */
export type SoundName =
  | 'on'
  | 'themeLight'
  | 'themeDark'
  | 'open'
  | 'close'
  | 'search'
  | 'drop'
  | 'select'
  | 'filter'
  /** One filter set back to "all" (a single falling note). */
  | 'clear'
  /** Every filter cleared at once by "Limpiar filtros" (a falling pair). */
  | 'reset'
  | 'copy'
  | 'top';

const KEY = 'sound';
const GAIN = 0.06;

export const uiSound = (name: SoundName) => document.dispatchEvent(new CustomEvent<SoundName>('ui:sound', { detail: name }));

const get = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
const set = (on: boolean) => {
  try {
    if (on) localStorage.setItem(KEY, 'on');
    else localStorage.removeItem(KEY);
  } catch {
    /* storage blocked: the setting still applies to this page */
  }
};

const supported = 'AudioContext' in window || 'webkitAudioContext' in window;
let enabled = supported && get() === 'on';
let synth: Promise<typeof import('./synth')> | undefined;

/** The module is cached; only a failed import (e.g. offline) is retried next time. */
const load = () =>
  (synth ??= import('./synth').catch((err: unknown) => {
    synth = undefined;
    throw err;
  }));

const play = (name: SoundName) => {
  load().then(
    (m) => m.play(name, GAIN),
    () => {
      /* synth could not load: stay silent */
    },
  );
};

document.addEventListener('ui:sound', (e) => {
  if (enabled) play((e as CustomEvent<SoundName>).detail);
});

// The footer's "back to top" is a plain anchor with no script of its own.
document.querySelectorAll('[data-top]').forEach((b) => b.addEventListener('click', () => uiSound('top')));

const btn = document.getElementById('sound-toggle');

if (btn) {
  const tip = btn.querySelector<HTMLElement>('[data-tip]');
  const label = (text: string) => {
    btn.setAttribute('aria-label', text);
    if (tip) tip.textContent = text;
  };

  if (!supported) {
    // No Web Audio: the control stays visible but explains why it does nothing.
    btn.setAttribute('aria-disabled', 'true');
    label(btn.dataset.unavailable ?? '');
  } else {
    const render = () => {
      btn.setAttribute('aria-pressed', String(enabled));
      label((enabled ? btn.dataset.off : btn.dataset.on) ?? '');
    };

    btn.addEventListener('click', () => {
      enabled = !enabled;
      set(enabled);
      render();
      if (enabled) play('on');
    });

    render();
  }
}
