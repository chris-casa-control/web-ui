import { Pipe, PipeTransform } from '@angular/core';
import { Nilable } from '@chriscasacontrol/base';
import { isNil } from 'lodash-es';
import { clampFractionDigits, LOCALE_ID } from '../../utils/number-format';

const DEFAULT_FRACTION_DIGITS = 2;

/**
 * Formats a number "pretty", e.g. 1234.5 → "1.234,5".
 * @param value
 * @param maximumFractionDigits shows at most x decimals (default: 2, clamped to 0..100)
 */
export function formatNumber(
  value: Nilable<number>,
  maximumFractionDigits = DEFAULT_FRACTION_DIGITS,
): string | null {
  if (isNil(value) || Number.isNaN(value)) return null;
  return new Intl.NumberFormat(LOCALE_ID, {
    maximumFractionDigits: clampFractionDigits(
      maximumFractionDigits,
      DEFAULT_FRACTION_DIGITS,
    ),
  }).format(value);
}

/**
 * Formats a number "pretty".
 * `{{ 1234.5 | decimal }}` → "1.234,5".
 */
@Pipe({ name: 'decimal' })
export class DecimalPipe implements PipeTransform {
  transform(
    value: Nilable<number>,
    maximumFractionDigits?: number,
  ): string | null {
    return formatNumber(value, maximumFractionDigits);
  }
}
