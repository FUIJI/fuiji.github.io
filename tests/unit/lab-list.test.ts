import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import type { CollectionEntry } from 'astro:content';
import { Window } from 'happy-dom';
import { expect, test } from 'vitest';
import LabList from '../../src/components/LabList.astro';

const entry = (id: string, data: Record<string, unknown>) =>
  ({ id, collection: 'lab', data: { draft: false, ...data } }) as unknown as CollectionEntry<'lab'>;

const posts = [
  entry('th-ocr', {
    title: 'ลองทำ OCR ใบเสร็จภาษาไทย',
    date: new Date('2026-11-02'),
    lang: 'th',
    summary: 'สรุปสั้นๆ ว่าลองอะไร',
    repo: 'private',
  }),
  entry('local-rag', {
    title: 'Local RAG on a machine with no GPU',
    date: new Date('2026-10-01'),
    lang: 'en',
    summary: 'One line on what was tried.',
    repo: 'https://github.com/FUIJI/local-rag-th',
  }),
];

async function render() {
  const container = await AstroContainer.create();
  const doc = new Window().document;
  doc.body.innerHTML = await container.renderToString(LabList, { props: { posts } });
  return doc;
}

test('section#lab with an h2 and one row per post', async () => {
  const doc = await render();
  expect(doc.querySelector('section#lab h2')?.textContent).toBe('Lab');
  expect(doc.querySelectorAll('#lab .entry').length).toBe(2);
});

test('each row links its title to /lab/<id>/ and shows the month', async () => {
  const rows = [...(await render()).querySelectorAll('#lab .entry')];
  expect(rows.map((r) => r.querySelector('b a')?.getAttribute('href'))).toEqual(['/lab/th-ocr/', '/lab/local-rag/']);
  expect(rows.map((r) => r.querySelector('.month')?.textContent)).toEqual(['2026-11', '2026-10']);
});

test('a Thai post row carries lang="th" and a TH pill; an English one EN', async () => {
  const [th, en] = [...(await render()).querySelectorAll('#lab .entry')];
  expect(th.getAttribute('lang')).toBe('th');
  expect(th.querySelector('.lang-tag')?.textContent).toBe('TH');
  expect(en.getAttribute('lang')).toBe('en');
  expect(en.querySelector('.lang-tag')?.textContent).toBe('EN');
});

test('a draft row (dev only) says so; a published row does not', async () => {
  const container = await AstroContainer.create();
  const doc = new Window().document;
  const draft = entry('wip', { ...posts[1].data, draft: true });
  doc.body.innerHTML = await container.renderToString(LabList, { props: { posts: [draft, posts[1]] } });
  const [d, published] = [...doc.querySelectorAll('#lab .entry')];
  expect(d.querySelector('.draft-tag')?.textContent).toBe('draft');
  expect(published.querySelector('.draft-tag')).toBeNull();
});

test('repo: a link when public, the plain word "private" otherwise', async () => {
  const [th, en] = [...(await render()).querySelectorAll('#lab .entry')];
  expect(th.querySelector('.repo')?.textContent).toBe('private');
  expect(th.querySelector('.repo')?.tagName).toBe('SPAN');
  expect(en.querySelector('a.repo')?.getAttribute('href')).toBe('https://github.com/FUIJI/local-rag-th');
});
