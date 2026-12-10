import { formatPercent, PercentPipe } from './percent.pipe';

// Intl uses a non-breaking space between number and percent sign in de-DE.
const NBSP = ' ';

describe('formatPercent', () => {
  it.each([null, undefined, Number.NaN])('returns null for %p', (value) => {
    expect(formatPercent(value)).toBeNull();
  });

  it('formats without decimals by default', () => {
    expect(formatPercent(0.125)).toBe(`13${NBSP}%`);
    expect(formatPercent(1)).toBe(`100${NBSP}%`);
    expect(formatPercent(0)).toBe(`0${NBSP}%`);
  });

  it('formats negative values and values above 100 %', () => {
    expect(formatPercent(-0.5)).toBe(`-50${NBSP}%`);
    expect(formatPercent(12.345)).toBe(`1.235${NBSP}%`);
  });

  it('shows no minus on values that round to zero', () => {
    expect(formatPercent(-0)).toBe(`0${NBSP}%`);
    expect(formatPercent(-0.001)).toBe(`0${NBSP}%`);
    expect(formatPercent(-0.001, 1)).toBe(`-0,1${NBSP}%`);
  });

  it('respects the given maximumFractionDigits', () => {
    expect(formatPercent(0.125, 1)).toBe(`12,5${NBSP}%`);
    expect(formatPercent(0.12345, 2)).toBe(`12,35${NBSP}%`);
  });

  it('clamps invalid maximumFractionDigits instead of throwing', () => {
    expect(formatPercent(0.125, -1)).toBe(`13${NBSP}%`);
    expect(formatPercent(0.125, 101)).toBe(`12,5${NBSP}%`);
    expect(formatPercent(0.12345, 2.7)).toBe(`12,35${NBSP}%`);
    expect(formatPercent(0.125, Number.NaN)).toBe(`13${NBSP}%`);
  });
});

describe('PercentPipe', () => {
  let pipe: PercentPipe;

  beforeEach(() => {
    pipe = new PercentPipe();
  });

  it('creates an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it.each([null, undefined, Number.NaN])('returns null for %p', (value) => {
    expect(pipe.transform(value)).toBeNull();
  });

  it('uses the default of 0 decimals when no argument is given', () => {
    expect(pipe.transform(0.125)).toBe(`13${NBSP}%`);
  });

  it('passes maximumFractionDigits through', () => {
    expect(pipe.transform(0.125, 1)).toBe(`12,5${NBSP}%`);
  });
});
