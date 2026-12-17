import { describe, expect, it } from 'vitest';
import {
  buildTradeListPipeline,
  buildTradeMatchFilter,
  parseTradeQuery,
} from '../utils/tradeQuery.js';

const USER_ID = '507f1f77bcf86cd799439011';

describe('tradeQuery', () => {
  it('applies defaults when query params are empty', () => {
    const parsed = parseTradeQuery({});
    expect(parsed.page).toBe(1);
    expect(parsed.pageSize).toBe(20);
    expect(parsed.sortBy).toBe('date');
    expect(parsed.sortOrder).toBe('desc');
  });

  it('clamps invalid page and caps pageSize at 100', () => {
    const parsed = parseTradeQuery({ page: '-3', pageSize: '500' });
    expect(parsed.page).toBe(1);
    expect(parsed.pageSize).toBe(100);
  });

  it('builds match filter with escaped symbol regex, side, tag, and date range', () => {
    const parsed = parseTradeQuery({
      search: 'BRK.B',
      side: 'BUY',
      tag: ' Breakout ',
      fromDate: '2026-12-01',
      toDate: '2026-12-15',
    });

    const filter = buildTradeMatchFilter(USER_ID, parsed);
    expect(filter.isDeleted).toBe(false);
    expect(filter.side).toBe('BUY');
    expect(filter.tags).toBe('breakout');
    expect(filter.symbol).toEqual({ $regex: 'BRK\\.B', $options: 'i' });
    expect(filter.entryDate).toEqual({
      $gte: new Date('2026-12-01T00:00:00.000Z'),
      $lte: new Date('2026-12-15T23:59:59.999Z'),
    });
  });

  it('builds aggregation pipeline with P&L sort and pagination facet', () => {
    const parsed = parseTradeQuery({ page: '2', pageSize: '20', sortBy: 'pnl', sortOrder: 'asc' });
    const pipeline = buildTradeListPipeline(USER_ID, parsed);

    expect(pipeline).toHaveLength(4);
    expect(pipeline[3]).toEqual({
      $facet: {
        items: [{ $skip: 20 }, { $limit: 20 }],
        totalCount: [{ $count: 'count' }],
      },
    });
  });
});
