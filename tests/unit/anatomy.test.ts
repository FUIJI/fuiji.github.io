import { expect, test } from 'vitest';
import { INTRO, LAYERS } from '../../src/data/anatomy';
import { anatomyState } from '../../src/lib/anatomy';

test('clamps and maps progress', () => {
  expect(anatomyState(0, 7)).toEqual({ p: 0, explode: 0, active: -1 });
  expect(anatomyState(0.09, 7).explode).toBeCloseTo(0.5);
  expect(anatomyState(0.2, 7).active).toBe(0);
  expect(anatomyState(0.999, 7).active).toBe(6);
  expect(anatomyState(1, 7).active).toBe(6);
  expect(anatomyState(-0.5, 7)).toEqual(anatomyState(0, 7));
  expect(anatomyState(3, 7)).toEqual(anatomyState(1, 7));
  expect(anatomyState(NaN, 7)).toEqual(anatomyState(0, 7));
  expect(anatomyState(1, 7)).toEqual({ p: 1, explode: 1, active: 6 });
});

test('each layer gets an equal share of the scroll after the first 20%', () => {
  for (let k = 0; k < 7; k++) {
    const start = 0.2 + (0.8 * k) / 7;
    expect(anatomyState(start + 1e-9, 7).active).toBe(k);
    if (k > 0) expect(anatomyState(start - 1e-9, 7).active).toBe(k - 1);
  }
});

test('seven layers, top to bottom, no empty field', () => {
  expect(LAYERS.map((l) => l.name)).toEqual(['Sources', 'Ingestion', 'Redpanda', 'Spark', 'Storage', 'API', 'Dashboard']);
  for (const l of LAYERS) for (const v of Object.values(l)) expect(v.trim()).not.toBe('');
});

test('the intro card counts the layers it introduces', () => {
  expect(INTRO.label).toBe('stock-streaming');
  expect(INTRO.count).toBe(`${LAYERS.length} layers`);
  expect(INTRO.title).toBe('Trades in, candles and an AI outlook out.');
});
