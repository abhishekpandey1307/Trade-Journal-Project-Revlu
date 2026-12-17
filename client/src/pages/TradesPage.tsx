import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, BookOpen, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import type { CreateTradeRequest, Trade } from '../../../shared/types';
import { parseApiError } from '../api/errors';
import * as tradesApi from '../api/tradesApi';
import { DeleteTradeModal } from '../components/DeleteTradeModal';
import { TradeFormModal } from '../components/TradeFormModal';
import { formatMoneyFromCents, toDateInputValue } from '../utils/format';

export function TradesPage() {
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingTrade, setEditingTrade] = useState<Trade | null>(null);
  const [deletingTrade, setDeletingTrade] = useState<Trade | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const tradesQuery = useQuery({
    queryKey: ['trades'],
    queryFn: tradesApi.getTrades,
  });

  const createMutation = useMutation({
    mutationFn: (payload: CreateTradeRequest) => tradesApi.createTrade(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['trades'] });
      setIsAddOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: CreateTradeRequest }) =>
      tradesApi.updateTrade(id, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['trades'] });
      setEditingTrade(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => tradesApi.deleteTrade(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['trades'] });
      setDeletingTrade(null);
      setActionError(null);
    },
    onError: (err) => {
      setActionError(parseApiError(err).message);
      setDeletingTrade(null);
    },
  });

  const trades = tradesQuery.data?.items ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Trades</h1>
          <p className="text-sm text-slate-600">Record and manage your trades.</p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Trade</span>
        </button>
      </div>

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
          <h2 className="text-base font-semibold text-slate-900">No trades recorded yet</h2>
          <p className="mt-1 text-sm text-slate-600">
            Click &ldquo;Add Trade&rdquo; to log your first trade.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Symbol</th>
                <th className="px-4 py-3">Side</th>
                <th className="px-4 py-3">Entry</th>
                <th className="px-4 py-3">Exit</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Entry Date</th>
                <th className="px-4 py-3">Tags</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {trades.map((trade) => (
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
                  <td className="px-4 py-3 whitespace-nowrap">
                    {toDateInputValue(trade.entryDate)}
                  </td>
                  <td className="px-4 py-3 max-w-[160px] truncate text-slate-600">
                    {trade.tags.length > 0 ? trade.tags.join(', ') : '—'}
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
              ))}
            </tbody>
          </table>
        </div>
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
