// Unit tests for the shared P&L module (profit, loss, open trades, rounding, and summary stats).
import { describe, expect, it } from 'vitest';
import { calculateSummaryStats, calculateTradePnlCents, isClosedTrade } from '../../../shared/pnl.js';

describe('shared P&L engine', () => {
  it('detects open vs closed trades', () => {
    expect(isClosedTrade({ exitPriceCents: null })).toBe(false);
    expect(isClosedTrade({ exitPriceCents: undefined })).toBe(false);
    expect(isClosedTrade({ exitPriceCents: 15000 })).toBe(true);
  });

  it('returns null for open trades', () => {
    const openTrade = {
      side: 'BUY',
      entryPriceCents: 10000,
      exitPriceCents: null,
      quantity: 5,
    };
    expect(calculateTradePnlCents(openTrade)).toBeNull();
  });

  it('calculates BUY profit and loss', () => {
    expect(
      calculateTradePnlCents({
        side: 'BUY',
        entryPriceCents: 10000,
        exitPriceCents: 12500,
        quantity: 4,
      }),
    ).toBe(10000);

    expect(
      calculateTradePnlCents({
        side: 'BUY',
        entryPriceCents: 10000,
        exitPriceCents: 9000,
        quantity: 3,
      }),
    ).toBe(-3000);
  });

  it('calculates SELL profit and loss', () => {
    expect(
      calculateTradePnlCents({
        side: 'SELL',
        entryPriceCents: 20000,
        exitPriceCents: 17500,
        quantity: 2,
      }),
    ).toBe(5000);

    expect(
      calculateTradePnlCents({
        side: 'SELL',
        entryPriceCents: 20000,
        exitPriceCents: 21500,
        quantity: 2,
      }),
    ).toBe(-3000);
  });

  it('rounds fractional quantity P&L to nearest integer paise/cents', () => {
    // (10001 - 10000) * 0.6 = 0.6 -> rounds to 1
    expect(
      calculateTradePnlCents({
        side: 'BUY',
        entryPriceCents: 10000,
        exitPriceCents: 10001,
        quantity: 0.6,
      }),
    ).toBe(1);

    // (10000 - 10001) * 0.4 = -0.4 -> rounds to -0 (0)
    expect(
      calculateTradePnlCents({
        side: 'BUY',
        entryPriceCents: 10000,
        exitPriceCents: 10001,
        quantity: -0.4,
      }),
    ).toBe(-0);
  });

  it('excludes open trades from summary statistics and computes win rate and averages', () => {
    const trades = [
      { side: 'BUY', entryPriceCents: 10000, exitPriceCents: 12000, quantity: 2 }, // +4000
      { side: 'SELL', entryPriceCents: 15000, exitPriceCents: 13000, quantity: 1 }, // +2000
      { side: 'BUY', entryPriceCents: 10000, exitPriceCents: 9000, quantity: 3 }, // -3000
      { side: 'BUY', entryPriceCents: 10000, exitPriceCents: 10000, quantity: 1 }, // 0 (breakeven)
      { side: 'BUY', entryPriceCents: 10000, exitPriceCents: null, quantity: 10 }, // open (excluded)
    ];

    const stats = calculateSummaryStats(trades);
    expect(stats.closedTradesCount).toBe(4);
    expect(stats.openTradesCount).toBe(1);
    expect(stats.winningTrades).toBe(2);
    expect(stats.losingTrades).toBe(1);
    expect(stats.breakevenTrades).toBe(1);
    expect(stats.totalPnlCents).toBe(3000);
    expect(stats.winRate).toBe(0.5);
    expect(stats.averageWinCents).toBe(3000);
    expect(stats.averageLossCents).toBe(-3000);
  });

  it('returns zeroes when there are no closed trades', () => {
    const stats = calculateSummaryStats([
      { side: 'BUY', entryPriceCents: 10000, exitPriceCents: null, quantity: 5 },
    ]);

    expect(stats).toEqual({
      closedTradesCount: 0,
      openTradesCount: 1,
      winningTrades: 0,
      losingTrades: 0,
      breakevenTrades: 0,
      totalPnlCents: 0,
      winRate: 0,
      averageWinCents: 0,
      averageLossCents: 0,
    });
  });
});
