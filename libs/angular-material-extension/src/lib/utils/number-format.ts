/** Numbers are always formatted German, whatever the language version. */
export const LOCALE_ID = 'de-DE';

/**
 * Keeps a fraction digit count in the range Intl.NumberFormat accepts (0..100),
 * so a bad value does not throw a RangeError while rendering.
 * @param digits requested number of fraction digits
 * @param fallback used when `digits` is NaN
 */
export function clampFractionDigits(digits: number, fallback: number): number {
  if (Number.isNaN(digits)) return fallback;
  return Math.min(100, Math.max(0, Math.trunc(digits)));
}
