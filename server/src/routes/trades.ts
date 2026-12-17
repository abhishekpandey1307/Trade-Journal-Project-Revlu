import { Router } from 'express';
import mongoose from 'mongoose';
import type { ApiErrorResponse, Trade, TradesListResponse } from '../../../shared/types.js';
import { createAuthMiddleware, type AuthenticatedRequest } from '../middleware/auth.js';
import { TradeModel, type ITrade } from '../models/Trade.js';
import { createTradeSchema, updateTradeSchema } from '../utils/tradeValidation.js';
import { formatZodErrors } from '../utils/validation.js';

const router = Router();
const requireAuth = createAuthMiddleware();

router.use(requireAuth);

function toTradeDto(doc: ITrade): Trade {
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

function normalizeTags(tags: string[] | undefined): string[] {
  if (!tags) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of tags) {
    const cleaned = raw.trim().toLowerCase();
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      result.push(cleaned);
    }
  }
  return result;
}

router.get('/', async (req: AuthenticatedRequest, res) => {
  const docs = await TradeModel.find({
    userId: req.userId,
    isDeleted: false,
  }).sort({ entryDate: -1, createdAt: -1 });

  const items = docs.map(toTradeDto);
  res.json({
    items,
    total: items.length,
  } satisfies TradesListResponse);
});

router.post('/', async (req: AuthenticatedRequest, res) => {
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

router.patch('/:id', async (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id ?? '');
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: 'Invalid trade ID' } satisfies ApiErrorResponse);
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
    res.status(404).json({ message: 'Trade not found' } satisfies ApiErrorResponse);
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
    } satisfies ApiErrorResponse);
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

router.delete('/:id', async (req: AuthenticatedRequest, res) => {
  const id = String(req.params.id ?? '');
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: 'Invalid trade ID' } satisfies ApiErrorResponse);
    return;
  }

  const deleted = await TradeModel.findOneAndUpdate(
    { _id: id, userId: req.userId, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true },
  );

  if (!deleted) {
    res.status(404).json({ message: 'Trade not found' } satisfies ApiErrorResponse);
    return;
  }

  res.json({ message: 'Trade deleted' });
});

export default router;
