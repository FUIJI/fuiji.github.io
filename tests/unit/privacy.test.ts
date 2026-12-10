import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { THAI_PHONE } from '../helpers/privacy';

// Made-up numbers, assembled at run time so this file never holds one as text (the scan below reads it too).
const parts = ['099', '123', '4567'];
const country = ['+', '66'].join('');

test('THAI_PHONE catches the usual ways a number is written', () => {
  for (const n of [parts.join(''), parts.join(' '), parts.join('-'), `${country} 99 123 4567`]) {
    expect(n).toMatch(THAI_PHONE);
  }
  for (const n of ['2026-12-10', `1${parts.join('')}`, '400K+', 'v0.9.12']) expect(n).not.toMatch(THAI_PHONE);
});

test('no tracked text file holds a phone number: it stays in the résumé PDF only (design §2)', () => {
  const binary = /\.(pdf|png|jpe?g|webp|ico|woff2?)$/i;
  const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
    .split('\0')
    .filter((f) => f && !binary.test(f));
  expect(files.filter((f) => THAI_PHONE.test(readFileSync(f, 'utf8')))).toEqual([]);
});
