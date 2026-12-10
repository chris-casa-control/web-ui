import { DecimalPipe, formatNumber } from './decimal.pipe';

describe('formatNumber', () => {
  it.each([null, undefined, Number.NaN])('returns null for %p', (value) => {
    expect(formatNumber(value)).toBeNull();
  });

  it('formats with german separators and at most 2 decimals by default', () => {
    expect(formatNumber(1234.5)).toBe('1.234,5');
    expect(formatNumber(1234.5678)).toBe('1.234,57');
    expect(formatNumber(1000000)).toBe('1.000.000');
  });

  it('formats zero and negative numbers', () => {
    expect(formatNumber(0)).toBe('0');
    expect(formatNumber(-1234.5)).toBe('-1.234,5');
  });

  it('shows no minus on values that round to zero', () => {
    expect(formatNumber(-0)).toBe('0');
    expect(formatNumber(-0.001)).toBe('0');
    expect(formatNumber(-0.004, 2)).toBe('0');
    expect(formatNumber(-0.005, 2)).toBe('-0,01');
  });

  it('respects the given maximumFractionDigits', () => {
    expect(formatNumber(1234.5678, 0)).toBe('1.235');
    expect(formatNumber(1234.5678, 3)).toBe('1.234,568');
  });

  it('clamps invalid maximumFractionDigits instead of throwing', () => {
    expect(formatNumber(1234.5678, -1)).toBe('1.235');
    expect(formatNumber(1.5, 101)).toBe('1,5');
    expect(formatNumber(1234.5678, 2.7)).toBe('1.234,57');
    expect(formatNumber(1234.5678, Number.NaN)).toBe('1.234,57');
  });
});

describe('DecimalPipe', () => {
  let pipe: DecimalPipe;

  beforeEach(() => (pipe = new DecimalPipe()));

  it('creates an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it.each([null, undefined, Number.NaN])('returns null for %p', (value) => {
    expect(pipe.transform(value)).toBeNull();
  });

  it('uses the default of 2 decimals when no argument is given', () => {
    expect(pipe.transform(1234.5678)).toBe('1.234,57');
  });

  it('passes maximumFractionDigits through', () => {
    expect(pipe.transform(1234.5678, 1)).toBe('1.234,6');
  });
});
