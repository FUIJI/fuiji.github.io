// @vitest-environment happy-dom
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, test } from 'vitest';
import { distFile, readPage } from '../helpers/dist';

// What the production build should publish: every post file except the template and drafts.
const CONTENT = resolve(process.cwd(), 'src/content/lab');
const expected = readdirSync(CONTENT)
  .filter((f) => /^[^_].*\.mdx?$/.test(f))
  .filter((f) => !/^draft:\s*true\s*(#.*)?$/m.test(readFileSync(resolve(CONTENT, f), 'utf8')))
  .map((f) => f.replace(/\.mdx?$/, ''))
  .sort();

const built = existsSync(distFile('lab')) ? readdirSync(distFile('lab')).sort() : [];

test('the build publishes exactly the non-draft posts', () => {
  expect(built).toEqual(expected);
});

describe('home page', () => {
  const home = () => readPage('index.html');

  test('lists one row per published post, linking to its page', () => {
    const links = [...home().querySelectorAll('#lab .entry b a')].map((a) => a.getAttribute('href'));
    expect(links.sort()).toEqual(expected.map((slug) => `/lab/${slug}/`));
  });

  test('shows the Lab section and nav link only when a post is published (design §5.4)', () => {
    const hasLab = expected.length > 0;
    expect(home().querySelector('section#lab') !== null).toBe(hasLab);
    expect(home().querySelector('nav a[href="/#lab"]') !== null).toBe(hasLab);
  });
});

describe.runIf(expected.length > 0)('post pages', () => {
  test.each(expected)('%s has one h1, an article in its own language and a way back', (slug) => {
    const doc = readPage(`lab/${slug}/index.html`);
    expect(doc.querySelectorAll('h1').length).toBe(1);
    expect(doc.querySelector('article')?.getAttribute('lang')).toMatch(/^(en|th)$/);
    expect(doc.querySelector('article a[href="/#lab"]')).not.toBeNull();
    expect(doc.querySelector('nav a[href="/#lab"]')).not.toBeNull();
  });
});
