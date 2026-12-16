import { expect, test } from 'vitest';
import { PROJECTS } from '../../src/data/projects';

test('every project links to a FUIJI repo on GitHub', () => {
  for (const p of PROJECTS) expect(p.repo).toMatch(/^https:\/\/github\.com\/FUIJI\/[A-Za-z0-9._-]+$/);
});
test('slugs are lowercase-hyphen and unique', () => {
  for (const p of PROJECTS) expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  expect(new Set(PROJECTS.map((p) => p.slug)).size).toBe(PROJECTS.length);
});
test('each project has 3–8 layers with every field filled', () => {
  for (const p of PROJECTS) {
    expect(p.layers.length).toBeGreaterThanOrEqual(3);
    expect(p.layers.length).toBeLessThanOrEqual(8);
    for (const l of p.layers) for (const v of Object.values(l)) expect(v.trim()).not.toBe('');
  }
});
test('the intro card counts the layers it introduces', () => {
  for (const p of PROJECTS) expect(p.intro.count).toBe(`${p.layers.length} layers`);
});
test('a live link, where there is one, is https with a label', () => {
  for (const p of PROJECTS) if (p.live) {
    expect(p.live.href).toMatch(/^https:\/\//);
    expect(p.live.label.trim()).not.toBe('');
  }
});
test('drawings are plain SVG: no scripts, no event handlers', () => {
  for (const l of PROJECTS.flatMap((p) => p.layers)) expect(l.svg).not.toMatch(/<script|\son\w+=/i);
});
test('stock-streaming first, then backend-twitter-api', () => {
  expect(PROJECTS.map((p) => p.slug)).toEqual(['stock-streaming', 'backend-twitter-api']);
  expect(PROJECTS[0].layers.map((l) => l.name)).toEqual(['Sources', 'Ingestion', 'Redpanda', 'Spark', 'Storage', 'API', 'Dashboard']);
  expect(PROJECTS[0].intro.title).toBe('Trades in, candles and an AI outlook out.');
  expect(PROJECTS[0].live).toEqual({ label: 'Live dashboard', href: 'https://stock-streaming.vercel.app' });
  expect(PROJECTS[1].layers.map((l) => l.name)).toEqual(['Request', 'Validation', 'Service', 'X client', 'Error mapping', 'Tests & CI']);
  expect(PROJECTS[1].intro.title).toBe('A hashtag or a user in, one flat JSON shape out.');
  expect(PROJECTS[1].live).toBeUndefined();
});
