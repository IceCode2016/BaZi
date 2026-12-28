/** Rounds fractions that sum to 1 to whole percentages that sum to exactly 100. */
export function toPercents(fractions: number[]): number[] {
  const out = fractions.map((f) => Math.floor(f * 100));
  const byRemainder = fractions.map((f, i) => ({ i, rest: f * 100 - out[i] })).sort((a, b) => b.rest - a.rest);
  const missing = 100 - out.reduce((a, b) => a + b, 0);
  for (const { i } of byRemainder.slice(0, missing)) out[i] += 1;
  return out;
}
