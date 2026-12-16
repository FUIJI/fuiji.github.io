// Switching between projects, as pure helpers the component's script can call and the tests can
// feed numbers into (design §5.6). No DOM access.

/** Next index one step in `dir`, clamped to [0, count - 1]: no wrap-around. */
export function stepIndex(index: number, dir: -1 | 1, count: number): number {
  return Math.max(0, Math.min(count - 1, index + dir));
}

/** +1 (next) for a leftward swipe, -1 for a rightward one, 0 unless |dx| >= 48 and |dx| > 1.5·|dy|. */
export function swipeDirection(dx: number, dy: number): -1 | 0 | 1 {
  if (Math.abs(dx) < 48 || Math.abs(dx) <= 1.5 * Math.abs(dy)) return 0;
  return dx < 0 ? 1 : -1;
}

/**
 * Trackpad gesture: returns a function fed each wheel event's deltas and a timestamp; it fires ±1
 * once per gesture. Sideways deltas add up past the threshold (positive deltaX = next); a vertical
 * delta resets the sum; after firing it stays quiet until the cooldown has passed.
 */
export function createWheelSwipe(threshold = 80, cooldownMs = 700) {
  let sum = 0;
  let firedAt = -Infinity;
  return (deltaX: number, deltaY: number, now: number): -1 | 0 | 1 => {
    if (now < firedAt + cooldownMs) return 0;
    if (Math.abs(deltaY) >= Math.abs(deltaX)) {
      sum = 0;
      return 0;
    }
    sum += deltaX;
    if (Math.abs(sum) < threshold) return 0;
    const dir: -1 | 1 = sum > 0 ? 1 : -1;
    firedAt = now;
    sum = 0;
    return dir;
  };
}
