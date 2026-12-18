// Statistics dashboard page: summary cards, cumulative P&L chart, symbol/tag P&L chart, and date filter.
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  BarChart3,
  Loader2,
  RotateCcw,
  Tag,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { parseApiError } from '../api/errors';
import * as tradesApi from '../api/tradesApi';
import { useTheme } from '../context/ThemeContext';
import { formatMoneyFromCents } from '../utils/format';

function StatCard({ label, value, tone = 'neutral', className = '' }) {
  const toneClass =
    tone === 'positive'
      ? 'text-emerald-700 dark:text-emerald-400'
      : tone === 'negative'
        ? 'text-rose-700 dark:text-rose-400'
        : 'text-slate-900 dark:text-white';

  return (
    <div
      className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-xs ${className}`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className={`mt-1.5 sm:mt-2 text-xl sm:text-2xl font-bold tabular-nums ${toneClass}`}>
        {value}
      </p>
    </div>
  );
}

export function StatsPage() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [groupBy, setGroupBy] = useState('symbol');

  const statsQuery = useQuery({
    queryKey: ['trade-stats', { fromDate, toDate }],
    queryFn: ({ signal }) => tradesApi.getTradeStats({ fromDate, toDate }, signal),
  });

  const summary = statsQuery.data?.summary;
  const cumulativeData = (statsQuery.data?.cumulativeSeries ?? []).map((item) => ({
    ...item,
    cumulativeRupees: item.cumulativePnlCents / 100,
    tradeRupees: item.tradePnlCents / 100,
  }));

  const rawGrouped =
    groupBy === 'tag' ? (statsQuery.data?.byTag ?? []) : (statsQuery.data?.bySymbol ?? []);
  const groupedData = rawGrouped.map((item) => ({
    ...item,
    pnlRupees: item.pnlCents / 100,
  }));

  const hasDateFilter = Boolean(fromDate || toDate);

  const gridStroke = isDark ? '#1e293b' : '#e2e8f0';
  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const tooltipStyle = {
    borderRadius: '10px',
    border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    color: isDark ? '#f1f5f9' : '#0f172a',
    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.15)',
    fontSize: '12px',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Statistics
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Performance metrics and charts based on closed trades.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap sm:items-center gap-2">
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            aria-label="From date"
            className="w-full sm:w-auto rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 sm:py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
          <span className="hidden sm:inline text-sm text-slate-500 dark:text-slate-400">to</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            aria-label="To date"
            className="w-full sm:w-auto rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 sm:py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
          />
          {hasDateFilter && (
            <button
              type="button"
              onClick={() => {
                setFromDate('');
                setToDate('');
              }}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 sm:py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {statsQuery.isLoading ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 flex items-center justify-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
          <span>Loading statistics...</span>
        </div>
      ) : statsQuery.isError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/40 p-6 flex items-start gap-2 text-sm text-red-700 dark:text-red-300"
        >
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{parseApiError(statsQuery.error).message}</span>
        </div>
      ) : !summary || summary.closedTradesCount === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center">
          <BarChart3 className="w-8 h-8 mx-auto text-slate-400 mb-3" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            No closed trades to analyze
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {hasDateFilter
              ? 'No closed trades found in the selected date range.'
              : 'Close a trade (add an exit price) to see your performance statistics and charts.'}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            <StatCard
              className="col-span-2 sm:col-span-1"
              label="Total P&L"
              value={`${summary.totalPnlCents > 0 ? '+' : ''}${formatMoneyFromCents(summary.totalPnlCents)}`}
              tone={
                summary.totalPnlCents > 0
                  ? 'positive'
                  : summary.totalPnlCents < 0
                    ? 'negative'
                    : 'neutral'
              }
            />
            <StatCard label="Win Rate" value={`${(summary.winRate * 100).toFixed(1)}%`} />
            <StatCard
              label="Average Win"
              value={formatMoneyFromCents(summary.averageWinCents)}
              tone={summary.averageWinCents > 0 ? 'positive' : 'neutral'}
            />
            <StatCard
              label="Average Loss"
              value={formatMoneyFromCents(summary.averageLossCents)}
              tone={summary.averageLossCents < 0 ? 'negative' : 'neutral'}
            />
            <StatCard label="Closed Trades" value={String(summary.closedTradesCount)} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <div className="min-w-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Cumulative P&amp;L Over Time
                </h2>
              </div>
              <div className="h-60 sm:h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={cumulativeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="date" tick={{ fontSize: 12, fill: tickColor }} />
                    <YAxis tick={{ fontSize: 12, fill: tickColor }} />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(val) => [`₹${Number(val).toFixed(2)}`, 'Cumulative P&L']}
                    />
                    <Area
                      type="monotone"
                      dataKey="cumulativeRupees"
                      stroke="#10b981"
                      fill={isDark ? 'rgba(16, 185, 129, 0.18)' : '#d1fae5'}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="min-w-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    P&amp;L by {groupBy === 'tag' ? 'Tag' : 'Symbol'}
                  </h2>
                </div>

                <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setGroupBy('symbol')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                      groupBy === 'symbol'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>By Symbol</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGroupBy('tag')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                      groupBy === 'tag'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span>By Tag</span>
                  </button>
                </div>
              </div>

              <div className="h-60 sm:h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={groupedData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
                    <XAxis dataKey="label" tick={{ fontSize: 12, fill: tickColor }} />
                    <YAxis tick={{ fontSize: 12, fill: tickColor }} />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(val) => [`₹${Number(val).toFixed(2)}`, 'Total P&L']}
                    />
                    <Bar dataKey="pnlRupees" radius={[4, 4, 0, 0]}>
                      {groupedData.map((entry) => (
                        <Cell
                          key={entry.label}
                          fill={entry.pnlCents >= 0 ? '#10b981' : '#f43f5e'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
