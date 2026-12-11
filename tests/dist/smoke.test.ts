// @vitest-environment happy-dom
import { expect, test } from 'vitest';
import { readPage } from '../helpers/dist';

test('home page is built, in English', () => {
  expect(readPage('index.html').documentElement.lang).toBe('en');
});
