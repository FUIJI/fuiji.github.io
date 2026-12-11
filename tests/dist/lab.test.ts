// @vitest-environment happy-dom
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, test } from 'vitest';
import { SITE } from '../../src/data/site';
import { distFile, listDist, readPage } from '../helpers/dist';

// What the production build should publish: every post file except the template and drafts.
const CONTENT = resolve(process.cwd(), 'src/content/lab');
const files = readdirSync(CONTENT).filter((f) => /\.mdx?$/.test(f));
const source = (f: string) => readFileSync(resolve(CONTENT, f), 'utf8');
// YAML 1.2 booleans: true, True, TRUE. Anything else (quoted, yes) fails the schema, so the build stops.
const isDraft = (f: string) => /^draft:\s*(true|True|TRUE)\s*(#.*)?$/m.test(source(f));
const posts = files.filter((f) => !f.startsWith('_') && !isDraft(f));
const slug = (f: string) => f.replace(/\.mdx?$/, '');
const expected = posts.map(slug).sort();

const built = existsSync(distFile('lab')) ? readdirSync(distFile('lab')).sort() : [];

test('post file names are lowercase words joined by hyphens, because the file name is the URL', () => {
  const bad = files.filter((f) => !f.startsWith('_') && !/^[a-z0-9]+(-[a-z0-9]+)*\.mdx?$/.test(f));
  expect(bad, `rename to lowercase-with-hyphens: ${bad.join(', ')}`).toEqual([]);
});

test('the build publishes exactly the non-draft posts (the template is a draft, so this always runs)', () => {
  expect(built).toEqual(expected);
});

describe('home page', () => {
  const home = () => readPage('index.html');

  test('lists one row per published post, linking to its page', () => {
    const links = [...home().querySelectorAll('#lab .entry b a')].map((a) => a.getAttribute('href'));
    expect(links.sort()).toEqual(expected.map((s) => `/lab/${s}/`));
  });

  test('shows the Lab section and nav link only when a post is published (design §5.4)', () => {
    const hasLab = expected.length > 0;
    expect(home().querySelector('section#lab') !== null).toBe(hasLab);
    expect(home().querySelector('nav a[href="/#lab"]') !== null).toBe(hasLab);
  });
});

describe.runIf(posts.length > 0)('post pages', () => {
  test.each(posts)('%s: language, title, description, canonical and a way back', (f) => {
    const doc = readPage(`lab/${slug(f)}/index.html`);
    const lang = /^lang:\s*(en|th)\b/m.exec(source(f))?.[1];
    const h1 = doc.querySelectorAll('h1');
    expect(h1.length).toBe(1);
    // design §5.4: the post's language is set on its root element; the nav stays English.
    expect(doc.documentElement.getAttribute('lang')).toBe(lang);
    expect(doc.querySelector('article')?.getAttribute('lang')).toBe(lang);
    expect(doc.querySelector('nav')?.getAttribute('lang')).toBe('en');
    expect(doc.title).toBe(`${h1[0].textContent?.trim()} · ${SITE.name}`);
    expect(doc.querySelector('meta[name="description"]')?.getAttribute('content')?.trim()).toBeTruthy();
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute('href')).toMatch(new RegExp(`^https://[^/]+/lab/${slug(f)}/$`));
    expect(doc.querySelector('article a[href="/#lab"]')).not.toBeNull();
    expect(doc.querySelector('nav a[href="/#lab"]')).not.toBeNull();
  });
});

describe('post bodies', () => {
  test.each(listDist('.html'))('%s: code blocks use the theme colours, tables sit in a scroll wrapper', (page) => {
    const doc = readPage(page);
    for (const pre of doc.querySelectorAll('pre')) expect(pre.getAttribute('style') ?? '').not.toMatch(/background/);
    for (const table of doc.querySelectorAll('table')) {
      expect(table.parentElement?.classList.contains('table-wrap')).toBe(true);
    }
  });
});
