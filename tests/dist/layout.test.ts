// @vitest-environment happy-dom
import { describe, expect, test } from 'vitest';
import { SITE } from '../../src/data/site';
import { readHtml, readPage } from '../helpers/dist';

const doc = () => readPage('index.html');

/** Runs the inline theme script against a fake document and the given storage; returns the theme it set. */
function runThemeScript(storage: Pick<Storage, 'getItem'>): string | undefined {
  const code = doc().head.querySelector('script#theme-init')?.textContent ?? '';
  const dataset: Record<string, string> = {};
  new Function('document', 'localStorage', code)({ documentElement: { dataset } }, storage);
  return dataset.theme;
}

describe('head', () => {
  test('title and description come from SITE', () => {
    expect(doc().title).toBe(SITE.title);
    expect(doc().querySelector('meta[name="description"]')?.getAttribute('content')).toBe(SITE.description);
  });

  test('canonical URL is the site root', () => {
    expect(doc().querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://fuiji.github.io/');
  });

  test('nothing loads from another origin', () => {
    const urls = [...doc().querySelectorAll('link[href], script[src]')].map(
      (el) => el.getAttribute('href') ?? el.getAttribute('src') ?? '',
    );
    for (const url of urls) expect(url).toMatch(/^(\/(?!\/)|https:\/\/fuiji\.github\.io\/)/);
    expect(readHtml('index.html')).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
  });
});

describe('theme script (Review Focus 2)', () => {
  test('applies a stored dark theme', () => {
    expect(runThemeScript({ getItem: () => 'dark' })).toBe('dark');
  });
  test('falls back to light for an unknown stored value', () => {
    expect(runThemeScript({ getItem: () => 'blue' })).toBe('light');
  });
  test('falls back to light when storage throws', () => {
    const blocked = { getItem: () => { throw new Error('blocked'); } };
    expect(() => runThemeScript(blocked)).not.toThrow();
    expect(runThemeScript(blocked)).toBe('light');
  });
});

describe('body', () => {
  test('the skip link is the first focusable element and targets main', () => {
    const first = doc().body.querySelector('a[href], button, input, select, textarea, [tabindex]');
    expect(first?.matches('a.skip-link[href="#main"]')).toBe(true);
    expect(doc().querySelector('main#main')).not.toBeNull();
  });

  test('nav links are root-relative', () => {
    const links = Object.fromEntries(
      [...doc().querySelectorAll('nav a')].map((a) => [a.textContent?.trim(), a.getAttribute('href')]),
    );
    expect(links).toMatchObject({ About: '/#about', Work: '/#anatomy', 'Résumé': '/resume.pdf' });
  });

  test('the theme toggle is hidden until its script runs (no-JS)', () => {
    const toggle = doc().querySelector('#theme-toggle');
    expect(toggle?.getAttribute('type')).toBe('button');
    expect(toggle?.hasAttribute('hidden')).toBe(true);
  });
});
