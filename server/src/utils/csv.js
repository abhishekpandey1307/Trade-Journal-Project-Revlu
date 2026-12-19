// Converts filtered trade records into a properly escaped CSV string for download.
import { calculateTradePnlCents } from '../../../shared/pnl.js';

const CSV_HEADERS = [
  'Symbol',
  'Side',
  'Entry Price',
  'Exit Price',
  'Quantity',
  'P&L',
  'Entry Date',
  'Exit Date',
  'Tags',
  'Notes',
];

/** Escape a single CSV cell if it contains commas, quotes, or newlines. */
export function escapeCsvCell(value) {
  if (value === null || value === undefined) {
    return '';
  }
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatCentsPlain(cents) {
  if (cents === null || cents === undefined) return '';
  return (cents / 100).toFixed(2);
}

function formatTimestamp(isoDate) {
  if (!isoDate) return '';
  return isoDate.slice(0, 16).replace('T', ' ');
}

/** Convert an array of trade DTOs into a CSV string with header row. */
export function tradesToCsv(trades) {
  const rows = [CSV_HEADERS.join(',')];

  for (const trade of trades) {
    const pnlCents = calculateTradePnlCents(trade);
    const cells = [
      trade.symbol,
      trade.side,
      formatCentsPlain(trade.entryPriceCents),
      formatCentsPlain(trade.exitPriceCents),
      trade.quantity,
      pnlCents === null ? '' : formatCentsPlain(pnlCents),
      formatTimestamp(trade.entryDate),
      formatTimestamp(trade.exitDate),
      (trade.tags ?? []).join('; '),
      trade.notes ?? '',
    ];

    rows.push(cells.map(escapeCsvCell).join(','));
  }

  return rows.join('\r\n');
}
