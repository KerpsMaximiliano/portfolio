/**
 * Tiny Web Audio synthesizer for UI sounds (no audio files). Loaded by
 * scripts/sound.ts only once sounds are on; the AudioContext is created on
 * the first sound, which always follows a user gesture.
 *
 * Each sound is one or two short notes: [start Hz, end Hz, ms, delay ms],
 * under 150 ms in total, at the fixed peak gain set in scripts/sound.ts.
 */
import type { SoundName } from './sound';

type Note = readonly [from: number, to: number, ms: number, delay?: number];

const SOUNDS: Record<SoundName, readonly Note[]> = {
  on: [
    [660, 660, 50],
    [880, 990, 70, 55],
  ],
  themeLight: [[392, 587, 110]],
  themeDark: [[587, 392, 110]],
  open: [[440, 660, 90]],
  close: [[660, 440, 90]],
  // Command palette: a soft two-step chime, distinct from the image viewer's sweep.
  search: [
    [523, 523, 45],
    [784, 784, 60, 50],
  ],
  // A filter list unfolding: very short and low.
  drop: [[330, 392, 45]],
  select: [[1046, 1046, 35]],
  filter: [[740, 880, 60]],
  clear: [[587, 440, 80]],
  // Every filter cleared at once: a descending pair.
  reset: [
    [698, 698, 40],
    [466, 466, 60, 45],
  ],
  // Email copied: a bright confirmation pair.
  copy: [
    [880, 880, 35],
    [1318, 1318, 55, 40],
  ],
  // Back to top: one quick upward glide.
  top: [[392, 784, 120]],
};

/** Below this, an exponential ramp is inaudible (and a ramp to 0 would throw). */
const SILENT = 0.0002;

const AudioCtor: typeof AudioContext | undefined =
  window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

let ctx: AudioContext | undefined;

const context = () => {
  if (!ctx && AudioCtor) {
    try {
      ctx = new AudioCtor();
    } catch {
      /* blocked or out of resources: stay silent */
    }
  }
  return ctx;
};

export const play = (name: SoundName, peak: number) => {
  if (peak < SILENT) return;
  const c = context();
  if (!c) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  const now = c.currentTime + 0.005;
  for (const [from, to, ms, delay = 0] of SOUNDS[name]) {
    const t0 = now + delay / 1000;
    const t1 = t0 + ms / 1000;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(from, t0);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, t1);
    // Fast attack, exponential decay: no clicks at either end.
    gain.gain.setValueAtTime(SILENT / 2, t0);
    gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(SILENT / 2, t1);
    osc.connect(gain).connect(c.destination);
    osc.start(t0);
    osc.stop(t1 + 0.01);
  }
};
