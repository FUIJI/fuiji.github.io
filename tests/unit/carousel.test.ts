import { expect, test } from 'vitest';
import { createWheelSwipe, stepIndex, swipeDirection } from '../../src/lib/carousel';

test('stepIndex clamps at both ends', () => {
  expect(stepIndex(0, 1, 2)).toBe(1);
  expect(stepIndex(1, 1, 2)).toBe(1);
  expect(stepIndex(0, -1, 2)).toBe(0);
  expect(stepIndex(0, 1, 1)).toBe(0);
});
test('swipeDirection needs a clear sideways move', () => {
  expect(swipeDirection(-60, 10)).toBe(1);
  expect(swipeDirection(60, 10)).toBe(-1);
  expect(swipeDirection(-40, 0)).toBe(0);    // too short
  expect(swipeDirection(-60, 50)).toBe(0);   // mostly vertical
  expect(swipeDirection(-48, 0)).toBe(1);    // threshold is inclusive
});
test('a wheel gesture fires once, then waits out the cooldown', () => {
  const wheel = createWheelSwipe(80, 700);
  expect(wheel(40, 0, 0)).toBe(0);
  expect(wheel(45, 0, 16)).toBe(1);
  expect(wheel(90, 0, 32)).toBe(0);          // same gesture, inside the cooldown
  expect(wheel(-90, 0, 800)).toBe(-1);       // a new gesture after it
});
test('vertical wheel movement resets the sideways sum', () => {
  const wheel = createWheelSwipe(80, 700);
  expect(wheel(50, 0, 0)).toBe(0);
  expect(wheel(5, 40, 16)).toBe(0);
  expect(wheel(50, 0, 32)).toBe(0);          // 50, not 100: the sum was reset
});
