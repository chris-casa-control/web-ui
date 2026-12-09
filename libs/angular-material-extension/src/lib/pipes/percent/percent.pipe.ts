import { Pipe, PipeTransform } from '@angular/core';
import { Nilable } from '@chriscasacontrol/base';
import { isNil } from 'lodash-es';

const LOCALE_ID = 'de-DE';

/**
 * Formats a ratio as a percentage in German format, e.g. 0.125 → "12,5 %".
 * @param value
 * @param maximumFractionDigits shows at most x decimals (default: 0)
 */
export function formatPercent(
  value: Nilable<number>,
  maximumFractionDigits = 0,
): string | null {
  if (isNil(value) || Number.isNaN(value)) return null;
  return new Intl.NumberFormat(LOCALE_ID, {
    style: 'percent',
    maximumFractionDigits,
  }).format(value);
}

/**
 * Formats a ratio as a percentage in German format.
 * `{{ 0.125 | percent }}` → "12,5 %".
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
