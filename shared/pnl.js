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

/**
 * Build chronological cumulative P&L data points for closed trades.
 */
export function buildCumulativePnlSeries(trades) {
  const closed = trades
    .map((trade) => ({
      trade,
      pnlCents: calculateTradePnlCents(trade),
      sortTime: Date.parse(trade.exitDate || trade.entryDate) || 0,
    }))
    .filter((item) => item.pnlCents !== null)
    .sort((a, b) => a.sortTime - b.sortTime);

  let runningTotal = 0;
  return closed.map(({ trade, pnlCents }) => {
    runningTotal += pnlCents;
    const rawDate = trade.exitDate || trade.entryDate;
    return {
      date: typeof rawDate === 'string' ? rawDate.slice(0, 10) : new Date(rawDate).toISOString().slice(0, 10),
      symbol: trade.symbol,
      tradePnlCents: pnlCents,
      cumulativePnlCents: runningTotal,
    };
  });
}

/**
 * Aggregate closed trade P&L grouped by 'symbol' or 'tag'.
 */
export function buildGroupedPnl(trades, groupBy = 'symbol') {
  const groups = new Map();

  for (const trade of trades) {
    const pnlCents = calculateTradePnlCents(trade);
    if (pnlCents === null) continue;

    const keys =
      groupBy === 'tag'
        ? trade.tags && trade.tags.length > 0
          ? trade.tags
          : ['untagged']
        : [trade.symbol];

    for (const key of keys) {
      const current = groups.get(key) ?? { label: key, pnlCents: 0, tradesCount: 0 };
      current.pnlCents += pnlCents;
      current.tradesCount += 1;
      groups.set(key, current);
    }
  }

  return Array.from(groups.values()).sort((a, b) => b.pnlCents - a.pnlCents);
}
