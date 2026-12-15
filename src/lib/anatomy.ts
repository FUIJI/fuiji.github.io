/**
 * Where the anatomy is for a scroll progress `p` through the stage, with `n` layers.
 * - `p` is clamped to [0, 1] (NaN counts as 0), so loading mid-page or resizing never breaks it.
 * - `explode`: 0 → 1 over the first 18%, as the stack separates.
 * - `active`: -1 (the intro card) until 20%, then each layer gets an equal share of the rest.
 */
export function anatomyState(p: number, n: number): { p: number; explode: number; active: number } {
  const clamped = Number.isNaN(p) ? 0 : Math.min(1, Math.max(0, p));
  const explode = Math.min(1, clamped / 0.18);
  const active = clamped < 0.2 ? -1 : Math.min(n - 1, Math.floor(((clamped - 0.2) / 0.8) * n));
  return { p: clamped, explode, active };
}
