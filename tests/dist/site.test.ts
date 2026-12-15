// @vitest-environment happy-dom
import { existsSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { distFile, listDist, readHtml, readPage } from '../helpers/dist';

const pages = listDist('.html');

/** A root-relative URL to the dist file it must point at: drop query/hash, treat a trailing / as index.html. */
function toFile(url: string): string {
  let p = url.split(/[?#]/)[0];
  if (p.endsWith('/')) p += 'index.html';
  return p;
}

describe('local links resolve (Review Focus 4)', () => {
  test.each(pages)('%s: every local src/href points at a built file', (page) => {
    const refs = [...readPage(page).querySelectorAll('a[href], link[href], script[src], img[src]')]
      .map((el) => el.getAttribute('href') ?? el.getAttribute('src') ?? '')
      .filter((url) => url.startsWith('/'));
    for (const ref of refs) expect(existsSync(distFile(toFile(ref))), `${page}: ${ref}`).toBe(true);
  });

  test.each(pages)('%s: every #fragment points at an element on the page', (page) => {
    const doc = readPage(page);
    const fragments = [...doc.querySelectorAll('a[href]')]
      .map((a) => a.getAttribute('href') ?? '')
      .filter((href) => href.startsWith('#'))
      .map((href) => href.slice(1));
    for (const id of fragments) expect(doc.getElementById(id), `${page}: #${id}`).not.toBeNull();
  });

  test('every /#fragment outside the index exists on the index', () => {
    const index = readPage('index.html');
    for (const page of pages.filter((p) => p !== 'index.html')) {
      const refs = [...readPage(page).querySelectorAll('a[href]')]
        .map((a) => a.getAttribute('href') ?? '')
        .filter((href) => href.startsWith('/#'));
      for (const ref of refs) expect(index.getElementById(ref.slice(2)), `${page}: ${ref}`).not.toBeNull();
    }
  });
});

describe('404 page', () => {
  test('404.html exists and links home', () => {
    const doc = readPage('404.html');
    expect([...doc.querySelectorAll('a[href]')].some((a) => a.getAttribute('href') === '/')).toBe(true);
  });

  test('the 404 page carries no canonical or og:url (that URL does not exist)', () => {
    const doc = readPage('404.html');
    expect(doc.querySelector('link[rel="canonical"]')).toBeNull();
    expect(doc.querySelector('meta[property="og:url"]')).toBeNull();
  });

  test('every other page still declares its canonical', () => {
    for (const page of pages.filter((p) => p !== '404.html')) {
      expect(readPage(page).querySelector('link[rel="canonical"]'), page).not.toBeNull();
    }
  });
});

describe('sitemap', () => {
  test('sitemap-index.xml exists and lists the root, never the 404 page', () => {
    const childUrl = readHtml('sitemap-index.xml').match(/<loc>([^<]+)<\/loc>/)?.[1];
    expect(childUrl, 'sitemap-index.xml should reference a child sitemap').toBeTruthy();
    if (!childUrl) return;
    const child = new URL(childUrl).pathname; // distFile() drops the leading slash
    const urls = [...readHtml(child).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(urls).toContain('https://fuiji.github.io/');
    expect(urls.filter((url) => url.includes('404'))).toHaveLength(0);
  });
});

describe('social metadata (Review Focus 4)', () => {
  test.each(pages)('%s: og:image, twitter card and favicon are set', (page) => {
    const doc = readPage(page);
    expect(doc.querySelector('meta[property="og:image"]')?.getAttribute('content')).toBe('https://fuiji.github.io/og.png');
    expect(doc.querySelector('meta[name="twitter:card"]')?.getAttribute('content')).toBe('summary_large_image');
    expect(doc.querySelector('link[rel="icon"]')?.getAttribute('href')).toBe('/favicon.svg');
  });

  test('og.png and favicon.svg are in the build', () => {
    expect(existsSync(distFile('og.png'))).toBe(true);
    expect(existsSync(distFile('favicon.svg'))).toBe(true);
  });
});
