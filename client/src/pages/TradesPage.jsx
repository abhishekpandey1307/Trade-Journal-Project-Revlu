// Main Trades page: loads paginated/filtered trades with React Query and opens Add, Edit, and Delete modals.
import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, BookOpen, Download, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { parseApiError } from '../api/errors';
import * as tradesApi from '../api/tradesApi';
import { DeleteTradeModal } from '../components/DeleteTradeModal';
import { Pagination } from '../components/Pagination';
import { TradeFiltersBar } from '../components/TradeFiltersBar';
import { TradeFormModal } from '../components/TradeFormModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { formatDateTimeDisplay, formatMoneyFromCents, getUserGreeting } from '../utils/format';
import { calculateTradePnlCents } from '../../../shared/pnl';

const PAGE_SIZE = 20;

export function TradesPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const toast = useToast();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingTrade, setEditingTrade] = useState(null);
  const [deletingTrade, setDeletingTrade] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [isExporting, setIsExporting] = useState(false);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [side, setSide] = useState('');
  const [tag, setTag] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');

  const debouncedSearch = useDebouncedValue(search, 300);
  const debouncedTag = useDebouncedValue(tag, 300);

  const queryParams = {
    page,
    pageSize: PAGE_SIZE,
    search: debouncedSearch || undefined,
    side: side || undefined,
    tag: debouncedTag || undefined,
    fromDate: fromDate || undefined,
    toDate: toDate || undefined,
    sortBy,
    sortOrder,
  };

  const tradesQuery = useQuery({
    queryKey: ['trades', queryParams],
    queryFn: ({ signal }) => tradesApi.getTrades(queryParams, signal),
    placeholderData: keepPreviousData,
  });

  const createMutation = useMutation({
    mutationFn: (payload) => tradesApi.createTrade(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['trades'] }),
        queryClient.invalidateQueries({ queryKey: ['trade-stats'] }),
      ]);
      setIsAddOpen(false);
      toast.success('Trade added');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => tradesApi.updateTrade(id, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['trades'] }),
        queryClient.invalidateQueries({ queryKey: ['trade-stats'] }),
      ]);
      setEditingTrade(null);
      toast.success('Trade updated');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => tradesApi.deleteTrade(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['trades'] }),
        queryClient.invalidateQueries({ queryKey: ['trade-stats'] }),
      ]);
      setDeletingTrade(null);
      setActionError(null);
      toast.success('Trade deleted');
    },
    onError: (err) => {
      setActionError(parseApiError(err).message);
      setDeletingTrade(null);
    },
  });

  const handleResetFilters = () => {
    setSearch('');
    setSide('');
    setTag('');
    setFromDate('');
    setToDate('');
    setSortBy('date');
    setSortOrder('desc');
    setPage(1);
  };

  const trades = tradesQuery.data?.items ?? [];
  const total = tradesQuery.data?.total ?? 0;
  const hasFilters = Boolean(debouncedSearch || side || debouncedTag || fromDate || toDate);

  const handleExportCsv = async () => {
    setActionError(null);
    setIsExporting(true);
    try {
      const blob = await tradesApi.exportTradesCsv(queryParams);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'trades.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Exported trades.csv');
    } catch (error) {
      setActionError(parseApiError(error).message);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 shadow-xs mb-2.5">
            <span aria-hidden="true">👋</span>
            <span>{getUserGreeting(user?.email)}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Trades
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Record, search, and filter your trades.
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={isExporting || total === 0}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 sm:py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Exporting...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Export CSV</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2.5 sm:py-2 text-sm font-medium text-white hover:bg-emerald-700 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Trade</span>
          </button>
        </div>
      </div>

      <TradeFiltersBar
        search={search}
        side={side}
        tag={tag}
        fromDate={fromDate}
        toDate={toDate}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        onSideChange={(val) => {
          setSide(val);
          setPage(1);
        }}
        onTagChange={(val) => {
          setTag(val);
          setPage(1);
        }}
        onFromDateChange={(val) => {
          setFromDate(val);
          setPage(1);
        }}
        onToDateChange={(val) => {
          setToDate(val);
          setPage(1);
        }}
        onSortByChange={(val) => {
          setSortBy(val);
          setPage(1);
        }}
        onSortOrderChange={(val) => {
          setSortOrder(val);
          setPage(1);
        }}
        onReset={handleResetFilters}
      />

      {actionError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {tradesQuery.isLoading ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 flex items-center justify-center gap-2 text-sm text-slate-600 dark:text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
          <span>Loading trades...</span>
        </div>
      ) : tradesQuery.isError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/40 p-6 flex items-start gap-2 text-sm text-red-700 dark:text-red-300"
        >
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{parseApiError(tradesQuery.error).message}</span>
        </div>
      ) : trades.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center">
          <BookOpen className="w-8 h-8 mx-auto text-slate-400 mb-3" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {hasFilters ? 'No matching trades found' : 'No trades recorded yet'}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {hasFilters
              ? 'Try adjusting or clearing your search and filters.'
              : 'Click "Add Trade" to log your first trade.'}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile card layout (< 768px) */}
          <div className="md:hidden space-y-3">
            {trades.map((trade) => {
              const pnlCents = calculateTradePnlCents(trade);
              const pnlClass =
                pnlCents === null
                  ? 'text-slate-400'
                  : pnlCents > 0
                    ? 'text-emerald-700 font-semibold'
                    : pnlCents < 0
                      ? 'text-rose-700 font-semibold'
                      : 'text-slate-700 font-medium';

              return (
                <div
                  key={trade.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-semibold text-slate-900 dark:text-white truncate">
                        {trade.symbol}
                      </span>
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium shrink-0 ${
                          trade.side === 'BUY'
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {trade.side}
                      </span>
                    </div>
                    <span className={`text-sm shrink-0 ${pnlClass}`}>
                      {pnlCents === null
                        ? 'Open'
                        : `${pnlCents > 0 ? '+' : ''}${formatMoneyFromCents(pnlCents)}`}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                    <div>
                      <span className="text-slate-400 dark:text-slate-500">Entry: </span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {formatMoneyFromCents(trade.entryPriceCents)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 dark:text-slate-500">Exit: </span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {trade.exitPriceCents !== null
                          ? formatMoneyFromCents(trade.exitPriceCents)
                          : 'Open'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 dark:text-slate-500">Qty: </span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {trade.quantity}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 dark:text-slate-500">Time: </span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {formatDateTimeDisplay(trade.entryDate)}
                      </span>
                    </div>
                  </div>

                  {(trade.tags.length > 0 || trade.notes) && (
                    <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                      {trade.tags.length > 0 && (
                        <p className="truncate">
                          <span className="text-slate-400 dark:text-slate-500">Tags: </span>
                          {trade.tags.join(', ')}
                        </p>
                      )}
                      {trade.notes && (
                        <p className="truncate">
                          <span className="text-slate-400 dark:text-slate-500">Notes: </span>
                          {trade.notes}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditingTrade(trade)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingTrade(trade)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900/60 px-3 py-1.5 text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tablet & Desktop table layout (>= 768px) */}
          <div className="hidden md:block rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3.5 whitespace-nowrap">Symbol</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Side</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Entry</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Exit</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Qty</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">P&amp;L</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Entry Time</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Tags</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Notes</th>
                  <th className="px-4 py-3.5 whitespace-nowrap text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {trades.map((trade) => {
                  const pnlCents = calculateTradePnlCents(trade);
                  const pnlPillClass =
                    pnlCents === null
                      ? 'text-slate-400 dark:text-slate-500'
                      : pnlCents > 0
                        ? 'inline-flex rounded-md bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 text-emerald-700 dark:text-emerald-300 font-semibold ring-1 ring-emerald-200/70 dark:ring-emerald-800/60'
                        : pnlCents < 0
                          ? 'inline-flex rounded-md bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 text-rose-700 dark:text-rose-300 font-semibold ring-1 ring-rose-200/70 dark:ring-rose-800/60'
                          : 'text-slate-700 dark:text-slate-300 font-medium';

                  return (
                    <tr
                      key={trade.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                        {trade.symbol}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            trade.side === 'BUY'
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-200/60 dark:ring-emerald-800/60'
                              : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 ring-1 ring-rose-200/60 dark:ring-rose-800/60'
                          }`}
                        >
                          {trade.side}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap tabular-nums text-slate-700 dark:text-slate-300">
                        {formatMoneyFromCents(trade.entryPriceCents)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap tabular-nums text-slate-700 dark:text-slate-300">
                        {trade.exitPriceCents !== null
                          ? formatMoneyFromCents(trade.exitPriceCents)
                          : 'Open'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap tabular-nums text-slate-700 dark:text-slate-300">
                        {trade.quantity}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                        <span className={pnlPillClass}>
                          {pnlCents === null
                            ? 'Open'
                            : `${pnlCents > 0 ? '+' : ''}${formatMoneyFromCents(pnlCents)}`}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap tabular-nums text-slate-600 dark:text-slate-400">
                        {formatDateTimeDisplay(trade.entryDate)}
                      </td>
                      <td
                        className="px-4 py-3 max-w-[140px] truncate whitespace-nowrap text-slate-600 dark:text-slate-400"
                        title={trade.tags.join(', ')}
                      >
                        {trade.tags.length > 0 ? trade.tags.join(', ') : '—'}
                      </td>
                      <td
                        className="px-4 py-3 max-w-[180px] truncate whitespace-nowrap text-slate-600 dark:text-slate-400"
                        title={trade.notes}
                      >
                        {trade.notes || '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingTrade(trade)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingTrade(trade)}
                            className="inline-flex items-center gap-1 rounded-md border border-red-200 dark:border-red-900/60 px-2.5 py-1 text-xs font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <Pagination
            page={page}
            pageSize={PAGE_SIZE}
            total={total}
            isDisabled={tradesQuery.isFetching}
            onPageChange={setPage}
          />
        </>
      )}

      {isAddOpen && (
        <TradeFormModal
          isSaving={createMutation.isPending}
          onClose={() => setIsAddOpen(false)}
          onSubmit={async (payload) => {
            await createMutation.mutateAsync(payload);
          }}
        />
      )}

      {editingTrade && (
        <TradeFormModal
          initialTrade={editingTrade}
          isSaving={updateMutation.isPending}
          onClose={() => setEditingTrade(null)}
          onSubmit={async (payload) => {
            await updateMutation.mutateAsync({ id: editingTrade.id, payload });
          }}
        />
      )}

      {deletingTrade && (
        <DeleteTradeModal
          trade={deletingTrade}
          isDeleting={deleteMutation.isPending}
          onCancel={() => setDeletingTrade(null)}
          onConfirm={() => deleteMutation.mutate(deletingTrade.id)}
        />
      )}
    </div>
  );
}
