import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { contrastRatio, themeTokens } from '../helpers/color';

// Exact values from docs/design.md §5.1.
const SPEC = {
  light: {
    '--paper': '#f3f0e9', '--ink': '#121212', '--muted': '#6b6760', '--line': '#d9d3c7',
    '--slab': '#fbf9f4', '--slab-edge': '#e4ddcf', '--slab-side': '#d3cab8',
    '--accent': '#c2410c', '--glow': 'rgba(194,65,12,.18)',
  },
  dark: {
    '--paper': '#09090b', '--ink': '#f1ece2', '--muted': '#8d877c', '--line': '#26252a',
    '--slab': '#141418', '--slab-edge': '#24232a', '--slab-side': '#1b1a20',
    '--accent': '#d4af37', '--glow': 'rgba(212,175,55,.22)',
  },
};

test('contrastRatio spans 1 to 21', () => {
  expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
  expect(contrastRatio('#777777', '#777777')).toBe(1);
});

describe.each(['light', 'dark'] as const)('%s theme', (theme) => {
  const css = readFileSync('src/styles/global.css', 'utf8');
  const t = themeTokens(css, theme);

  test('tokens match the spec exactly', () => {
    expect(t).toMatchObject(SPEC[theme]);
  });

  test.each(['--ink', '--muted', '--accent'])('%s text meets WCAG AA on paper and slab', (fg) => {
    for (const bg of ['--paper', '--slab']) expect(contrastRatio(t[fg], t[bg])).toBeGreaterThanOrEqual(4.5);
  });
});
