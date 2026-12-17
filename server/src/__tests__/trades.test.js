import { describe, expect, it } from 'vitest';
import { createTradeSchema, updateTradeSchema } from '../utils/tradeValidation.js';

describe('trade validation', () => {
  it('accepts a valid open trade without exit price or exit date', () => {
    const parsed = createTradeSchema.safeParse({
      symbol: 'RELIANCE',
      side: 'BUY',
      entryPriceCents: 250050,
      quantity: 10,
      entryDate: '2026-12-10',
      tags: ['breakout'],
      notes: 'Strong volume',
    });

    expect(parsed.success).toBe(true);
  });

  it('rejects non-integer entryPriceCents', () => {
    const parsed = createTradeSchema.safeParse({
      symbol: 'AAPL',
      side: 'BUY',
      entryPriceCents: 125.5,
      quantity: 5,
      entryDate: '2026-12-10',
    });

    expect(parsed.success).toBe(false);
  });

  it('rejects exitDate earlier than entryDate', () => {
    const parsed = createTradeSchema.safeParse({
      symbol: 'AAPL',
      side: 'SELL',
      entryPriceCents: 15000,
      exitPriceCents: 14500,
      quantity: 2,
      entryDate: '2026-12-12',
      exitDate: '2026-12-10',
    });

    expect(parsed.success).toBe(false);
  });

  it('allows partial updates via updateTradeSchema', () => {
    const parsed = updateTradeSchema.safeParse({
      exitPriceCents: 260000,
      exitDate: '2026-12-15',
    });

    expect(parsed.success).toBe(true);
  });
});
