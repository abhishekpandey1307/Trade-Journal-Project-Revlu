// Converts prices to/from integer paise/cents and formats currency and dates for display.
/** Format integer paise/cents as currency string only at display time. */
export function formatMoneyFromCents(cents) {
  const value = cents / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/** Convert decimal string (e.g. "2500.50") to integer paise/cents. */
export function parseDecimalToCents(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.round(num * 100);
}

/** Convert integer paise/cents to plain decimal string for form inputs. */
export function centsToInputString(cents) {
  if (cents === null || cents === undefined) return '';
  return (cents / 100).toFixed(2);
}

/** Format an ISO date string as YYYY-MM-DD for display and date inputs. */
export function toDateInputValue(isoDate) {
  if (!isoDate) return '';
  return isoDate.slice(0, 10);
}
