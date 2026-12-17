import { useState, type FormEvent } from 'react';
import { AlertCircle, Loader2, Save, X } from 'lucide-react';
import type { CreateTradeRequest, Trade, TradeSide } from '../../../shared/types';
import { parseApiError } from '../api/errors';
import { centsToInputString, parseDecimalToCents, toDateInputValue } from '../utils/format';

interface TradeFormModalProps {
  initialTrade?: Trade | null;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateTradeRequest) => Promise<void>;
}

interface FormValues {
  symbol: string;
  side: TradeSide;
  entryPrice: string;
  exitPrice: string;
  quantity: string;
  entryDate: string;
  exitDate: string;
  tags: string;
  notes: string;
}

function validateForm(values: FormValues): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!values.symbol.trim()) {
    errors.symbol = 'Symbol is required';
  }

  const entryCents = parseDecimalToCents(values.entryPrice);
  if (!values.entryPrice.trim()) {
    errors.entryPriceCents = 'Entry price is required';
  } else if (entryCents === null) {
    errors.entryPriceCents = 'Entry price must be greater than 0';
  }

  if (values.exitPrice.trim()) {
    const exitCents = parseDecimalToCents(values.exitPrice);
    if (exitCents === null) {
      errors.exitPriceCents = 'Exit price must be greater than 0';
    }
  }

  const qty = Number(values.quantity);
  if (!values.quantity.trim()) {
    errors.quantity = 'Quantity is required';
  } else if (!Number.isFinite(qty) || qty <= 0) {
    errors.quantity = 'Quantity must be greater than 0';
  }

  if (!values.entryDate) {
    errors.entryDate = 'Entry date is required';
  }

  if (values.entryDate && values.exitDate && values.exitDate < values.entryDate) {
    errors.exitDate = 'Exit date cannot be before entry date';
  }

  return errors;
}

export function TradeFormModal({
  initialTrade,
  isSaving,
  onClose,
  onSubmit,
}: TradeFormModalProps) {
  const [values, setValues] = useState<FormValues>(() => ({
    symbol: initialTrade?.symbol ?? '',
    side: initialTrade?.side ?? 'BUY',
    entryPrice: initialTrade ? centsToInputString(initialTrade.entryPriceCents) : '',
    exitPrice: initialTrade ? centsToInputString(initialTrade.exitPriceCents) : '',
    quantity: initialTrade ? String(initialTrade.quantity) : '',
    entryDate: initialTrade ? toDateInputValue(initialTrade.entryDate) : '',
    exitDate: initialTrade ? toDateInputValue(initialTrade.exitDate) : '',
    tags: initialTrade ? initialTrade.tags.join(', ') : '',
    notes: initialTrade?.notes ?? '',
  }));

  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const isEditing = Boolean(initialTrade);

  const updateField = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    const nextValues = { ...values, [key]: value };
    setValues(nextValues);
    if (hasSubmitted) {
      setFieldErrors(validateForm(nextValues));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setHasSubmitted(true);
    setFormError(null);

    const errors = validateForm(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const entryPriceCents = parseDecimalToCents(values.entryPrice)!;
    const exitPriceCents = values.exitPrice.trim() ? parseDecimalToCents(values.exitPrice) : null;
    const tags = values.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload: CreateTradeRequest = {
      symbol: values.symbol.trim().toUpperCase(),
      side: values.side,
      entryPriceCents,
      exitPriceCents,
      quantity: Number(values.quantity),
      entryDate: values.entryDate,
      exitDate: values.exitDate || null,
      tags,
      notes: values.notes.trim(),
    };

    try {
      await onSubmit(payload);
    } catch (error) {
      const parsed = parseApiError(error);
      setFormError(parsed.message);
      if (Object.keys(parsed.fieldErrors).length > 0) {
        setFieldErrors(parsed.fieldErrors);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-xl bg-white border border-slate-200 shadow-lg p-6 my-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            {isEditing ? 'Edit Trade' : 'Add Trade'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm text-slate-600 hover:bg-slate-100 disabled:opacity-50"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>

        {formError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="symbol" className="block text-sm font-medium text-slate-700 mb-1">
                Symbol <span className="text-red-600">*</span>
              </label>
              <input
                id="symbol"
                type="text"
                value={values.symbol}
                onChange={(e) => updateField('symbol', e.target.value)}
                placeholder="RELIANCE or AAPL"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase placeholder:normal-case placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
              {fieldErrors.symbol && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.symbol}</p>
              )}
            </div>

            <div>
              <label htmlFor="side" className="block text-sm font-medium text-slate-700 mb-1">
                Side <span className="text-red-600">*</span>
              </label>
              <select
                id="side"
                value={values.side}
                onChange={(e) => updateField('side', e.target.value as TradeSide)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              >
                <option value="BUY">Buy</option>
                <option value="SELL">Sell</option>
              </select>
              {fieldErrors.side && <p className="mt-1 text-xs text-red-600">{fieldErrors.side}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="entryPrice" className="block text-sm font-medium text-slate-700 mb-1">
                Entry Price <span className="text-red-600">*</span>
              </label>
              <input
                id="entryPrice"
                type="number"
                step="0.01"
                value={values.entryPrice}
                onChange={(e) => updateField('entryPrice', e.target.value)}
                placeholder="2500.50"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
              {fieldErrors.entryPriceCents && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.entryPriceCents}</p>
              )}
            </div>

            <div>
              <label htmlFor="exitPrice" className="block text-sm font-medium text-slate-700 mb-1">
                Exit Price
              </label>
              <input
                id="exitPrice"
                type="number"
                step="0.01"
                value={values.exitPrice}
                onChange={(e) => updateField('exitPrice', e.target.value)}
                placeholder="2620.00 (optional)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
              {fieldErrors.exitPriceCents && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.exitPriceCents}</p>
              )}
            </div>

            <div>
              <label htmlFor="quantity" className="block text-sm font-medium text-slate-700 mb-1">
                Quantity <span className="text-red-600">*</span>
              </label>
              <input
                id="quantity"
                type="number"
                step="any"
                value={values.quantity}
                onChange={(e) => updateField('quantity', e.target.value)}
                placeholder="10"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
              {fieldErrors.quantity && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.quantity}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="entryDate" className="block text-sm font-medium text-slate-700 mb-1">
                Entry Date <span className="text-red-600">*</span>
              </label>
              <input
                id="entryDate"
                type="date"
                value={values.entryDate}
                onChange={(e) => updateField('entryDate', e.target.value)}
                placeholder="YYYY-MM-DD"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
              {fieldErrors.entryDate && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.entryDate}</p>
              )}
            </div>

            <div>
              <label htmlFor="exitDate" className="block text-sm font-medium text-slate-700 mb-1">
                Exit Date
              </label>
              <input
                id="exitDate"
                type="date"
                value={values.exitDate}
                onChange={(e) => updateField('exitDate', e.target.value)}
                placeholder="YYYY-MM-DD"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              />
              {fieldErrors.exitDate && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.exitDate}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="tags" className="block text-sm font-medium text-slate-700 mb-1">
              Tags
            </label>
            <input
              id="tags"
              type="text"
              value={values.tags}
              onChange={(e) => updateField('tags', e.target.value)}
              placeholder="breakout, swing (comma separated)"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            />
            {fieldErrors.tags && <p className="mt-1 text-xs text-red-600">{fieldErrors.tags}</p>}
          </div>

          <div>
            <label htmlFor="notes" className="block text-sm font-medium text-slate-700 mb-1">
              Notes
            </label>
            <textarea
              id="notes"
              rows={3}
              value={values.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Setup reason, target, or lessons learned..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            />
            {fieldErrors.notes && <p className="mt-1 text-xs text-red-600">{fieldErrors.notes}</p>}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{isEditing ? 'Update Trade' : 'Save Trade'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
