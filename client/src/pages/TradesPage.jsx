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
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { formatMoneyFromCents, toDateInputValue } from '../utils/format';
import { calculateTradePnlCents } from '../../../shared/pnl';

const PAGE_SIZE = 20;

export function TradesPage() {
  const queryClient = useQueryClient();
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
    } catch (error) {
      setActionError(parseApiError(error).message);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Trades</h1>
          <p className="text-sm text-slate-600">Record, search, and filter your trades.</p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={isExporting || total === 0}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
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
        <div className="rounded-xl border border-slate-200 bg-white p-12 flex items-center justify-center gap-2 text-sm text-slate-600">
          <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
          <span>Loading trades...</span>
        </div>
      ) : tradesQuery.isError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-6 flex items-start gap-2 text-sm text-red-700"
        >
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{parseApiError(tradesQuery.error).message}</span>
        </div>
      ) : trades.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <BookOpen className="w-8 h-8 mx-auto text-slate-400 mb-3" />
          <h2 className="text-base font-semibold text-slate-900">
            {hasFilters ? 'No matching trades found' : 'No trades recorded yet'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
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
                  className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-semibold text-slate-900 truncate">{trade.symbol}</span>
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium shrink-0 ${
                          trade.side === 'BUY'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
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

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                    <div>
                      <span className="text-slate-400">Entry: </span>
                      <span className="font-medium text-slate-800">
                        {formatMoneyFromCents(trade.entryPriceCents)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Exit: </span>
                      <span className="font-medium text-slate-800">
                        {trade.exitPriceCents !== null
                          ? formatMoneyFromCents(trade.exitPriceCents)
                          : 'Open'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Qty: </span>
                      <span className="font-medium text-slate-800">{trade.quantity}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Date: </span>
                      <span className="font-medium text-slate-800">
                        {toDateInputValue(trade.entryDate)}
                      </span>
                    </div>
                  </div>

                  {(trade.tags.length > 0 || trade.notes) && (
                    <div className="space-y-1 text-xs text-slate-600 pt-1 border-t border-slate-100">
                      {trade.tags.length > 0 && (
                        <p className="truncate">
                          <span className="text-slate-400">Tags: </span>
                          {trade.tags.join(', ')}
                        </p>
                      )}
                      {trade.notes && (
                        <p className="truncate">
                          <span className="text-slate-400">Notes: </span>
                          {trade.notes}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditingTrade(trade)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingTrade(trade)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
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
          <div className="hidden md:block rounded-xl border border-slate-200 bg-white overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3 whitespace-nowrap">Symbol</th>
                  <th className="px-4 py-3 whitespace-nowrap">Side</th>
                  <th className="px-4 py-3 whitespace-nowrap">Entry</th>
                  <th className="px-4 py-3 whitespace-nowrap">Exit</th>
                  <th className="px-4 py-3 whitespace-nowrap">Qty</th>
                  <th className="px-4 py-3 whitespace-nowrap">P&amp;L</th>
                  <th className="px-4 py-3 whitespace-nowrap">Entry Date</th>
                  <th className="px-4 py-3 whitespace-nowrap">Tags</th>
                  <th className="px-4 py-3 whitespace-nowrap">Notes</th>
                  <th className="px-4 py-3 whitespace-nowrap text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {trades.map((trade) => {
                  const pnlCents = calculateTradePnlCents(trade);
                  const pnlClass =
                    pnlCents === null
                      ? 'text-slate-400'
                      : pnlCents > 0
                        ? 'text-emerald-700 font-medium'
                        : pnlCents < 0
                          ? 'text-rose-700 font-medium'
                          : 'text-slate-700';

                  return (
                    <tr key={trade.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                        {trade.symbol}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                            trade.side === 'BUY'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {trade.side}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {formatMoneyFromCents(trade.entryPriceCents)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {trade.exitPriceCents !== null
                          ? formatMoneyFromCents(trade.exitPriceCents)
                          : 'Open'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">{trade.quantity}</td>
                      <td className={`px-4 py-3 whitespace-nowrap ${pnlClass}`}>
                        {pnlCents === null
                          ? 'Open'
                          : `${pnlCents > 0 ? '+' : ''}${formatMoneyFromCents(pnlCents)}`}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {toDateInputValue(trade.entryDate)}
                      </td>
                      <td
                        className="px-4 py-3 max-w-[140px] truncate whitespace-nowrap text-slate-600"
                        title={trade.tags.join(', ')}
                      >
                        {trade.tags.length > 0 ? trade.tags.join(', ') : '—'}
                      </td>
                      <td
                        className="px-4 py-3 max-w-[180px] truncate whitespace-nowrap text-slate-600"
                        title={trade.notes}
                      >
                        {trade.notes || '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingTrade(trade)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingTrade(trade)}
                            className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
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
