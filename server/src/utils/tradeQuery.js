// Parses search, filter, sort, and pagination query params and builds the MongoDB aggregation pipeline.
import { Types } from 'mongoose';

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parsePositiveInt(raw, fallback) {
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 1) return fallback;
  return Math.floor(num);
}

/** Parse and sanitize query parameters for GET /api/trades. */
export function parseTradeQuery(query) {
  const page = parsePositiveInt(query.page, DEFAULT_PAGE);
  const pageSize = Math.min(parsePositiveInt(query.pageSize, DEFAULT_PAGE_SIZE), MAX_PAGE_SIZE);

  const search = typeof query.search === 'string' && query.search.trim()
    ? query.search.trim()
    : undefined;

  const side = query.side === 'BUY' || query.side === 'SELL' ? query.side : undefined;

  const tag = typeof query.tag === 'string' && query.tag.trim()
    ? query.tag.trim().toLowerCase()
    : undefined;

  let fromDate;
  if (typeof query.fromDate === 'string' && query.fromDate.trim()) {
    const parsed = new Date(`${query.fromDate.trim()}T00:00:00.000Z`);
    if (!Number.isNaN(parsed.getTime())) fromDate = parsed;
  }

  let toDate;
  if (typeof query.toDate === 'string' && query.toDate.trim()) {
    const parsed = new Date(`${query.toDate.trim()}T23:59:59.999Z`);
    if (!Number.isNaN(parsed.getTime())) toDate = parsed;
  }

  const sortBy = query.sortBy === 'pnl' ? 'pnl' : 'date';
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

  return { page, pageSize, search, side, tag, fromDate, toDate, sortBy, sortOrder };
}

/** Build MongoDB $match filter from parsed trade query parameters. */
export function buildTradeMatchFilter(userId, parsed) {
  const match = {
    userId: new Types.ObjectId(userId),
    isDeleted: false,
  };

  if (parsed.search) {
    match.symbol = { $regex: escapeRegex(parsed.search), $options: 'i' };
  }

  if (parsed.side) {
    match.side = parsed.side;
  }

  if (parsed.tag) {
    match.tags = parsed.tag;
  }

  if (parsed.fromDate || parsed.toDate) {
    const dateFilter = {};
    if (parsed.fromDate) dateFilter.$gte = parsed.fromDate;
    if (parsed.toDate) dateFilter.$lte = parsed.toDate;
    match.entryDate = dateFilter;
  }

  return match;
}

/** Build MongoDB aggregation pipeline for filtered, sorted, paginated trades. */
export function buildTradeListPipeline(userId, parsed) {
  const match = buildTradeMatchFilter(userId, parsed);
  const sortDir = parsed.sortOrder === 'asc' ? 1 : -1;
  const skip = (parsed.page - 1) * parsed.pageSize;

  const pipeline = [{ $match: match }];

  if (parsed.sortBy === 'pnl') {
    pipeline.push({
      $addFields: {
        isClosed: { $cond: [{ $ne: ['$exitPriceCents', null] }, 1, 0] },
        computedPnl: {
          $cond: [
            { $eq: ['$exitPriceCents', null] },
            0,
            {
              $multiply: [
                {
                  $cond: [
                    { $eq: ['$side', 'BUY'] },
                    { $subtract: ['$exitPriceCents', '$entryPriceCents'] },
                    { $subtract: ['$entryPriceCents', '$exitPriceCents'] },
                  ],
                },
                '$quantity',
              ],
            },
          ],
        },
      },
    });
    pipeline.push({
      $sort: { isClosed: -1, computedPnl: sortDir, entryDate: -1, createdAt: -1 },
    });
  } else {
    pipeline.push({
      $sort: { entryDate: sortDir, createdAt: sortDir },
    });
  }

  pipeline.push({
    $facet: {
      items: [{ $skip: skip }, { $limit: parsed.pageSize }],
      totalCount: [{ $count: 'count' }],
    },
  });

  return pipeline;
}
