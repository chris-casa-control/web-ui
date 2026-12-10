import { Pipe, PipeTransform } from '@angular/core';
import { Nilable } from '@chriscasacontrol/base';
import { isNil } from 'lodash-es';
import { clampFractionDigits, LOCALE_ID } from '../../utils/number-format';

const DEFAULT_FRACTION_DIGITS = 0;

/**
 * Formats a ratio as a percentage in German format,
 * e.g. 0.125 → "13 %", or 0.125 with 1 decimal → "12,5 %".
 * @param value
 * @param maximumFractionDigits shows at most x decimals (default: 0, clamped to 0..100)
 */
export function formatPercent(
  value: Nilable<number>,
  maximumFractionDigits = DEFAULT_FRACTION_DIGITS,
): string | null {
  if (isNil(value) || Number.isNaN(value)) return null;
  return new Intl.NumberFormat(LOCALE_ID, {
    style: 'percent',
    // No minus on values that round to zero ("-0").
    signDisplay: 'negative',
    maximumFractionDigits: clampFractionDigits(
      maximumFractionDigits,
      DEFAULT_FRACTION_DIGITS,
    ),
  }).format(value);
}

/**
 * Formats a ratio as a percentage in German format.
 * `{{ 0.125 | percent }}` → "13 %", `{{ 0.125 | percent:1 }}` → "12,5 %".
 */
@Pipe({ name: 'percent' })
export class PercentPipe implements PipeTransform {
  transform(
    value: Nilable<number>,
    maximumFractionDigits?: number,
  ): string | null {
    return formatPercent(value, maximumFractionDigits);
  }
}
