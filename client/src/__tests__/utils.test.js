// Unit tests for frontend money/date formatters and shared API error parser.
import { describe, expect, it } from 'vitest';
import { parseApiError } from '../api/errors.js';
import {
  centsToInputString,
  formatDateTimeDisplay,
  formatMoneyFromCents,
  parseDecimalToCents,
  toDateTimeInputValue,
} from '../utils/format.js';

describe('format utils', () => {
  it('converts decimal strings to integer paise/cents', () => {
    expect(parseDecimalToCents('2500.50')).toBe(250050);
    expect(parseDecimalToCents('100')).toBe(10000);
    expect(parseDecimalToCents('')).toBeNull();
    expect(parseDecimalToCents('-5')).toBeNull();
  });

  it('converts integer paise/cents back to input string and currency display', () => {
    expect(centsToInputString(250050)).toBe('2500.50');
    expect(centsToInputString(null)).toBe('');
    expect(formatMoneyFromCents(250050)).toContain('2,500.50');
  });

  it('formats ISO timestamps for datetime-local inputs and display', () => {
    const iso = new Date(2026, 11, 18, 14, 30).toISOString();
    expect(toDateTimeInputValue(iso)).toBe('2026-12-18T14:30');
    expect(formatDateTimeDisplay(iso)).toBe('2026-12-18 14:30');
    expect(toDateTimeInputValue('')).toBe('');
  });
});

describe('parseApiError', () => {
  it('extracts message from Error instances and unknown values', () => {
    expect(parseApiError(new Error('Network down'))).toEqual({
      message: 'Network down',
      fieldErrors: {},
    });
    expect(parseApiError('unexpected')).toEqual({
      message: 'An unexpected error occurred.',
      fieldErrors: {},
    });
  });
});
