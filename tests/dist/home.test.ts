// @vitest-environment happy-dom
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { EMAIL, LINKS } from '../../src/data/site';
import { distFile, listDist, readHtml, readPage } from '../helpers/dist';
import { THAI_PHONE } from '../helpers/privacy';

const doc = () => readPage('index.html');
const text = (el: Element | null | undefined) => el?.textContent?.replace(/\s+/g, ' ').trim();
const hrefs = (selector: string) => [...doc().querySelectorAll(selector)].map((a) => a.getAttribute('href'));

describe('hero', () => {
  test('headline, with the second half as the accent', () => {
    expect(text(doc().querySelector('#top h1'))).toBe('I build what sits between raw data and the people who use it.');
    expect(text(doc().querySelector('#top h1 em'))).toBe('the people who use it.');
  });

  test('proof row', () => {
    expect([...doc().querySelectorAll('#top .proof b')].map(text)).toEqual(['400K+', '~70%', '~135 MB', '260+']);
  });

  test('calls to action', () => {
    expect(hrefs('#top .cta a')).toEqual(['/resume.pdf', '#anatomy']);
  });
});

describe('about', () => {
  test('has Path, How I work and a dated Now', () => {
    const headings = [...doc().querySelectorAll('#about h3')].map(text);
    expect(headings).toEqual(expect.arrayContaining(['Path', 'How I work']));
    expect(headings.find((h) => h?.startsWith('Now'))).toContain('updated Dec 2026');
  });
});

describe('contact', () => {
  test('is a footer outside main, labelled Contact, with the links', () => {
    expect(doc().querySelector('footer#contact')).not.toBeNull();
    expect(doc().querySelector('main #contact')).toBeNull();
    const heading = doc().querySelector('#contact h2');
    expect(text(heading)).toBe('Contact');
    expect(heading?.classList.contains('mono')).toBe(true);
    expect(readHtml('index.html')).not.toContain('own hardware');
    expect(hrefs('#contact a')).toEqual(expect.arrayContaining([LINKS.linkedin, LINKS.github, '/resume.pdf']));
  });

  test('the email link has no address in the HTML until its script runs', () => {
    const link = doc().querySelector('#email-link');
    expect(link?.hasAttribute('href')).toBe(false);
    expect(link?.getAttribute('data-user')).toBe(EMAIL.user);
    expect(link?.getAttribute('data-domain')).toBe(EMAIL.domain);
  });

  test('the email script builds a working mailto link', () => {
    const code = doc().querySelector('script#email-init')?.textContent ?? '';
    const link = { dataset: { user: 'someone', domain: 'example.com' }, href: '', textContent: '' };
    new Function('document', code)({ getElementById: (id: string) => (id === 'email-link' ? link : null) });
    expect(link.href).toBe('mailto:someone@example.com');
    expect(link.textContent).toBe('someone@example.com');
  });
});

describe('privacy on every page (design §2 anti-goals)', () => {
  test.each(listDist('.html'))('%s has no phone number', (page) => {
    expect(readHtml(page)).not.toMatch(THAI_PHONE);
  });

  test.each(listDist('.html'))('%s never writes the email address joined', (page) => {
    expect(readHtml(page)).not.toContain(`${EMAIL.user}@${EMAIL.domain}`);
  });

  test('without JS the home page reads user [at] domain (Review Focus 5)', () => {
    expect(readHtml('index.html')).toContain(`${EMAIL.user} [at] ${EMAIL.domain}`);
  });
});

test('the résumé PDF is served at /resume.pdf', () => {
  expect(existsSync(distFile('resume.pdf'))).toBe(true);
  expect(readFileSync(distFile('resume.pdf')).subarray(0, 4).toString()).toBe('%PDF');
});
