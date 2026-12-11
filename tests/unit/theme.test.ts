import { expect, test } from 'vitest';
import { nextTheme, saveTheme, toggleLabel } from '../../src/lib/theme';

test('nextTheme flips the theme, treating anything but dark as light', () => {
  expect(nextTheme('light')).toBe('dark');
  expect(nextTheme('dark')).toBe('light');
  expect(nextTheme(undefined)).toBe('dark');
  expect(nextTheme('blue')).toBe('dark');
});

test('toggleLabel names the theme a click switches to', () => {
  expect(toggleLabel('light')).toEqual({ text: 'Dark', ariaLabel: 'Switch to dark theme' });
  expect(toggleLabel('dark')).toEqual({ text: 'Light', ariaLabel: 'Switch to light theme' });
});

test('saveTheme stores the choice under "theme"', () => {
  const saved: Record<string, string> = {};
  saveTheme('dark', () => ({ setItem: (k, v) => { saved[k] = v; } }));
  expect(saved).toEqual({ theme: 'dark' });
});

test('saveTheme ignores blocked storage (Review Focus 2)', () => {
  const setItemThrows = () => ({ setItem: () => { throw new Error('quota'); } });
  const accessThrows = () => { throw new Error('SecurityError: storage disabled'); };
  expect(() => saveTheme('dark', setItemThrows)).not.toThrow();
  expect(() => saveTheme('dark', accessThrows)).not.toThrow();
});
