/**
 * Document-level events shared by header scripts. Constants only, no side
 * effects, so any script can import them without running another one.
 */

/** Dispatched right before the search dialog opens (button or Ctrl+K / ⌘K). */
export const SEARCH_OPEN_EVENT = 'search:open';

/** Asks the palette list in the theme control to close (menu.ts, on closing). */
export const PALETTE_CLOSE_EVENT = 'palette:close';
