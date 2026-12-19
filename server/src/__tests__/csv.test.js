// Unit tests for CSV escaping and trade-to-CSV formatting.
import { describe, expect, it } from 'vitest';
import { escapeCsvCell, tradesToCsv } from '../utils/csv.js';

describe('csv export utils', () => {
  it('escapes commas, quotes, and newlines properly', () => {
    expect(escapeCsvCell('hello, world')).toBe('"hello, world"');
    expect(escapeCsvCell('say "hi"')).toBe('"say ""hi"""');
    expect(escapeCsvCell('line1\nline2')).toBe('"line1\nline2"');
    expect(escapeCsvCell(null)).toBe('');
  });

  it('formats closed and open trades into CSV rows', () => {
    const csv = tradesToCsv([
      {
        symbol: 'RELIANCE',
        side: 'BUY',
        entryPriceCents: 250050,
        exitPriceCents: 260050,
        quantity: 2,
        entryDate: '2026-12-10T00:00:00.000Z',
        exitDate: '2026-12-12T00:00:00.000Z',
        tags: ['breakout', 'swing'],
        notes: 'Good, clean "breakout"',
      },
      {
        symbol: 'AAPL',
        side: 'SELL',
        entryPriceCents: 15000,
        exitPriceCents: null,
        quantity: 1,
        entryDate: '2026-12-15T00:00:00.000Z',
        exitDate: null,
        tags: [],
        notes: '',
      },
    ]);

    const lines = csv.split('\r\n');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toBe(
      'Symbol,Side,Entry Price,Exit Price,Quantity,P&L,Entry Date,Exit Date,Tags,Notes',
    );
    expect(lines[1]).toBe(
      'RELIANCE,BUY,2500.50,2600.50,2,200.00,2026-12-10 00:00,2026-12-12 00:00,breakout; swing,"Good, clean ""breakout"""',
    );
    expect(lines[2]).toBe('AAPL,SELL,150.00,,1,,2026-12-15 00:00,,,');
  });
});
