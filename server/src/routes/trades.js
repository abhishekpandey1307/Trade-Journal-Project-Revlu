// Trade API routes: list (with search/filter/sort/pagination), create, update, and soft-delete trades.
import { Router } from 'express';
import mongoose from 'mongoose';
import { createAuthMiddleware } from '../middleware/auth.js';
import { TradeModel } from '../models/Trade.js';
import { tradesToCsv } from '../utils/csv.js';
import { buildTradeListPipeline, parseTradeQuery } from '../utils/tradeQuery.js';
import { createTradeSchema, updateTradeSchema } from '../utils/tradeValidation.js';
import { formatZodErrors } from '../utils/validation.js';
import {
  buildCumulativePnlSeries,
  buildGroupedPnl,
  calculateSummaryStats,
} from '../../../shared/pnl.js';

const router = Router();
const requireAuth = createAuthMiddleware();

router.use(requireAuth);

function toTradeDto(doc) {
  return {
    id: doc._id.toString(),
    symbol: doc.symbol,
    side: doc.side,
    entryPriceCents: doc.entryPriceCents,
    exitPriceCents: doc.exitPriceCents,
    quantity: doc.quantity,
    entryDate: doc.entryDate.toISOString(),
    exitDate: doc.exitDate ? doc.exitDate.toISOString() : null,
    tags: doc.tags,
    notes: doc.notes,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function normalizeTags(tags) {
  if (!tags) return [];
  const seen = new Set();
  const result = [];
  for (const raw of tags) {
    const cleaned = raw.trim().toLowerCase();
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      result.push(cleaned);
    }
  }
  return result;
}

router.get('/stats', async (req, res) => {
  const parsed = parseTradeQuery(req.query);
  const docs = await TradeModel.find({
    userId: new mongoose.Types.ObjectId(req.userId),
    isDeleted: false,
  }).sort({ entryDate: 1, createdAt: 1 });

  let trades = docs.map(toTradeDto);
  if (parsed.fromDate || parsed.toDate) {
    trades = trades.filter((trade) => {
      const effectiveTime = Date.parse(trade.exitDate || trade.entryDate);
      if (parsed.fromDate && effectiveTime < parsed.fromDate.getTime()) return false;
      if (parsed.toDate && effectiveTime > parsed.toDate.getTime()) return false;
      return true;
    });
  }

  res.json({
    summary: calculateSummaryStats(trades),
    cumulativeSeries: buildCumulativePnlSeries(trades),
    bySymbol: buildGroupedPnl(trades, 'symbol'),
    byTag: buildGroupedPnl(trades, 'tag'),
  });
});

router.get('/export', async (req, res) => {
  const parsed = parseTradeQuery(req.query);
  const pipeline = buildTradeListPipeline(req.userId, {
    ...parsed,
    page: 1,
    pageSize: 10000,
  });
  const [result] = await TradeModel.aggregate(pipeline);
  const docs = result?.items ?? [];
  const csv = tradesToCsv(docs.map(toTradeDto));

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="trades.csv"');
  res.send(csv);
});

router.get('/', async (req, res) => {
  const parsed = parseTradeQuery(req.query);
  const pipeline = buildTradeListPipeline(req.userId, parsed);
  const [result] = await TradeModel.aggregate(pipeline);

  const docs = result?.items ?? [];
  const total = result?.totalCount[0]?.count ?? 0;

  res.json({
    items: docs.map(toTradeDto),
    total,
    page: parsed.page,
    pageSize: parsed.pageSize,
  });
});

router.post('/', async (req, res) => {
  const parsed = createTradeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json(formatZodErrors(parsed.error.issues));
    return;
  }

  const data = parsed.data;
  const created = await TradeModel.create({
    userId: req.userId,
    symbol: data.symbol.toUpperCase(),
    side: data.side,
    entryPriceCents: data.entryPriceCents,
    exitPriceCents: data.exitPriceCents ?? null,
    quantity: data.quantity,
    entryDate: new Date(data.entryDate),
    exitDate: data.exitDate ? new Date(data.exitDate) : null,
    tags: normalizeTags(data.tags),
    notes: data.notes ?? '',
  });

  res.status(201).json({ trade: toTradeDto(created) });
});

router.patch('/:id', async (req, res) => {
  const id = String(req.params.id ?? '');
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: 'Invalid trade ID' });
    return;
  }

  const parsed = updateTradeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json(formatZodErrors(parsed.error.issues));
    return;
  }

  const existing = await TradeModel.findOne({
    _id: id,
    userId: req.userId,
    isDeleted: false,
  });
  if (!existing) {
    res.status(404).json({ message: 'Trade not found' });
    return;
  }

  const data = parsed.data;
  const nextEntryDate = data.entryDate ? new Date(data.entryDate) : existing.entryDate;
  const nextExitDate =
    data.exitDate !== undefined
      ? data.exitDate
        ? new Date(data.exitDate)
        : null
      : existing.exitDate;

  if (nextExitDate && nextExitDate.getTime() < nextEntryDate.getTime()) {
    res.status(400).json({
      message: 'Please fix the highlighted fields',
      fieldErrors: { exitDate: 'Exit date cannot be before entry date' },
    });
    return;
  }

  if (data.symbol !== undefined) existing.symbol = data.symbol.toUpperCase();
  if (data.side !== undefined) existing.side = data.side;
  if (data.entryPriceCents !== undefined) existing.entryPriceCents = data.entryPriceCents;
  if (data.exitPriceCents !== undefined) existing.exitPriceCents = data.exitPriceCents;
  if (data.quantity !== undefined) existing.quantity = data.quantity;
  if (data.entryDate !== undefined) existing.entryDate = nextEntryDate;
  if (data.exitDate !== undefined) existing.exitDate = nextExitDate;
  if (data.tags !== undefined) existing.tags = normalizeTags(data.tags);
  if (data.notes !== undefined) existing.notes = data.notes;

  await existing.save();
  res.json({ trade: toTradeDto(existing) });
});

router.delete('/:id', async (req, res) => {
  const id = String(req.params.id ?? '');
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: 'Invalid trade ID' });
    return;
  }

  const deleted = await TradeModel.findOneAndUpdate(
    { _id: id, userId: req.userId, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true },
  );

  if (!deleted) {
    res.status(404).json({ message: 'Trade not found' });
    return;
  }

  res.json({ message: 'Trade deleted' });
});

export default router;
