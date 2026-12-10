import { clampFractionDigits } from './number-format';

describe('clampFractionDigits', () => {
  it.each([
    [0, 0],
    [2, 2],
    [100, 100],
    [-1, 0],
    [101, 100],
    [2.7, 2],
    [Number.POSITIVE_INFINITY, 100],
    [Number.NEGATIVE_INFINITY, 0],
  ])('clamps %p to %p', (digits, expected) => {
    expect(clampFractionDigits(digits, 5)).toBe(expected);
  });

  it('returns the fallback for NaN', () => {
    expect(clampFractionDigits(Number.NaN, 5)).toBe(5);
  });
});
