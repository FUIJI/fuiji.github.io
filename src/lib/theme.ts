export type Theme = 'light' | 'dark';

/** The theme a click on the toggle switches to. Anything but dark counts as light. */
export function nextTheme(current: string | undefined): Theme {
  return current === 'dark' ? 'light' : 'dark';
}

/** The toggle names the theme a click switches to; the visible word stays inside the accessible name. */
export function toggleLabel(current: string | undefined): { text: string; ariaLabel: string } {
  const next = nextTheme(current);
  return { text: next === 'dark' ? 'Dark' : 'Light', ariaLabel: `Switch to ${next} theme` };
}

/**
 * Remembers the choice. Blocked storage is ignored: the theme still switches for this page view.
 * Storage comes through a getter because merely reading `localStorage` throws when it is disabled.
 */
export function saveTheme(
  theme: Theme,
  storage: () => Pick<Storage, 'setItem'> = () => localStorage,
): void {
  try {
    storage().setItem('theme', theme);
  } catch {
    // Storage blocked (private mode, browser policy).
  }
}
