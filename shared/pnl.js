// Shared P&L rules: calculates per-trade P&L in integer paise/cents and summary stats (excluding open trades).

/** Return true when a trade has a recorded exit price (closed trade). */
export function isClosedTrade(trade) {
  return trade.exitPriceCents !== null && trade.exitPriceCents !== undefined;
}

/**
 * Calculate P&L in integer paise/cents for a single trade, or null if open.
 * Buy: (exit - entry) * quantity
 * Sell: (entry - exit) * quantity
 */
export function calculateTradePnlCents(trade) {
  if (!isClosedTrade(trade)) {
    return null;
  }

  const priceDiff =
    trade.side === 'BUY'
      ? trade.exitPriceCents - trade.entryPriceCents
      : trade.entryPriceCents - trade.exitPriceCents;

  return Math.round(priceDiff * trade.quantity);
}

/**
 * Calculate summary statistics across a list of trades.
 * Open trades are excluded from all statistics.
 */
export function calculateSummaryStats(trades) {
  let closedTradesCount = 0;
  let openTradesCount = 0;
  let winningTrades = 0;
  let losingTrades = 0;
  let breakevenTrades = 0;
  let totalPnlCents = 0;
  let totalWinCents = 0;
  let totalLossCents = 0;

  for (const trade of trades) {
    const pnlCents = calculateTradePnlCents(trade);
    if (pnlCents === null) {
      openTradesCount += 1;
      continue;
    }

    closedTradesCount += 1;
    totalPnlCents += pnlCents;

    if (pnlCents > 0) {
      winningTrades += 1;
      totalWinCents += pnlCents;
    } else if (pnlCents < 0) {
      losingTrades += 1;
      totalLossCents += pnlCents;
    } else {
      breakevenTrades += 1;
    }
  }

  const winRate = closedTradesCount === 0 ? 0 : winningTrades / closedTradesCount;
  const averageWinCents = winningTrades === 0 ? 0 : Math.round(totalWinCents / winningTrades);
  const averageLossCents = losingTrades === 0 ? 0 : Math.round(totalLossCents / losingTrades);

  return {
    closedTradesCount,
    openTradesCount,
    winningTrades,
    losingTrades,
    breakevenTrades,
    totalPnlCents,
    winRate,
    averageWinCents,
    averageLossCents,
  };
}
