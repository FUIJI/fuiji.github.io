import { describe, expect, test } from 'vitest';
import { formatDay, formatMonth, labSchema, publishedPosts } from '../../src/lib/lab';

const p = (id: string, date: string, draft = false) => ({ id, data: { date: new Date(date), draft } });
const posts = [p('a', '2026-10-01'), p('b', '2026-12-01'), p('c', '2026-11-01', true)];

describe('publishedPosts', () => {
  test('production drops drafts, newest first', () => {
    expect(publishedPosts(posts, false).map((x) => x.id)).toEqual(['b', 'a']);
  });

  test('dev keeps drafts', () => {
    expect(publishedPosts(posts, true).map((x) => x.id)).toEqual(['b', 'c', 'a']);
  });

  test('does not reorder the caller’s array', () => {
    publishedPosts(posts, true);
    expect(posts.map((x) => x.id)).toEqual(['a', 'b', 'c']);
  });
});

describe('dates are shown in UTC, as written in the front matter', () => {
  test('formatMonth', () => expect(formatMonth(new Date('2026-11-30T23:30:00Z'))).toBe('2026-11'));
  test('formatDay', () => expect(formatDay(new Date('2026-11-30T23:30:00Z'))).toBe('2026-11-30'));
});

describe('labSchema', () => {
  const valid = {
    title: 'Local RAG on a machine with no GPU',
    date: '2026-11-02',
    lang: 'en',
    summary: 'One line on what was tried.',
    repo: 'https://github.com/FUIJI/local-rag-th',
  };

  test('accepts a full post; draft defaults to false and the date is a Date', () => {
    const r = labSchema.safeParse(valid);
    expect(r.success).toBe(true);
    expect(r.data?.draft).toBe(false);
    expect(r.data?.date).toBeInstanceOf(Date);
  });

  test('accepts repo "private" and optional tags', () => {
    expect(labSchema.safeParse({ ...valid, repo: 'private', tags: ['ocr', 'thai'] }).success).toBe(true);
  });

  test.each([
    ['a missing title', { title: undefined }],
    ['an empty summary', { summary: '  ' }],
    ['lang jp', { lang: 'jp' }],
    ['repo that is not a URL', { repo: 'not a url' }],
    ['a non-http repo URL', { repo: 'ftp://example.com/x' }],
    ['an invalid date', { date: 'someday' }],
  ])('rejects %s', (_, change) => {
    expect(labSchema.safeParse({ ...valid, ...change }).success).toBe(false);
  });
});
