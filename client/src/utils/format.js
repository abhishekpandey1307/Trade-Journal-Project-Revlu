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

/** Format an ISO date string as YYYY-MM-DDTHH:mm (local time) for datetime-local inputs. */
export function toDateTimeInputValue(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Format an ISO date string as readable local date and time (e.g. "2026-12-18 18:16"). */
export function formatDateTimeDisplay(isoDate) {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Return a time-of-day greeting personalized with the user's email handle. */
export function getUserGreeting(email) {
  const hour = new Date().getHours();
  const timeGreeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const rawName = email ? email.split('@')[0] : '';
  return rawName ? `${timeGreeting}, ${rawName}` : `${timeGreeting}, Trader`;
}
