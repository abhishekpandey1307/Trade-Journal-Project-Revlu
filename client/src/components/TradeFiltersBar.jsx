// Filter and sort bar for searching trades by symbol, side, tag, date range, and sort order.
import { ArrowUpDown, RotateCcw, Search } from 'lucide-react';

export function TradeFiltersBar({
  search,
  side,
  tag,
  fromDate,
  toDate,
  sortBy,
  sortOrder,
  onSearchChange,
  onSideChange,
  onTagChange,
  onFromDateChange,
  onToDateChange,
  onSortByChange,
  onSortOrderChange,
  onReset,
}) {
  const hasActiveFilters = Boolean(search || side || tag || fromDate || toDate);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4 space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 sm:gap-3">
        <div className="lg:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search symbol (e.g. AAPL)"
            aria-label="Search by symbol"
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
        </div>

        <div>
          <select
            value={side}
            onChange={(e) => onSideChange(e.target.value)}
            aria-label="Filter by side"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          >
            <option value="">All sides</option>
            <option value="BUY">Buy</option>
            <option value="SELL">Sell</option>
          </select>
        </div>

        <div>
          <input
            type="text"
            value={tag}
            onChange={(e) => onTagChange(e.target.value)}
            placeholder="Tag (e.g. breakout)"
            aria-label="Filter by tag"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
        </div>

        <div>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => onFromDateChange(e.target.value)}
            aria-label="From date"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
        </div>

        <div>
          <input
            type="date"
            value={toDate}
            onChange={(e) => onToDateChange(e.target.value)}
            aria-label="To date"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>Sort by:</span>
          </span>
          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value)}
            aria-label="Sort field"
            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white focus:border-emerald-600 focus:outline-none"
          >
            <option value="date">Entry Date</option>
            <option value="pnl">P&amp;L</option>
          </select>
          <select
            value={sortOrder}
            onChange={(e) => onSortOrderChange(e.target.value)}
            aria-label="Sort order"
            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs bg-white focus:border-emerald-600 focus:outline-none"
          >
            <option value="desc">{sortBy === 'pnl' ? 'Highest first' : 'Newest first'}</option>
            <option value="asc">{sortBy === 'pnl' ? 'Lowest first' : 'Oldest first'}</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear filters</span>
          </button>
        )}
      </div>
    </div>
  );
}
