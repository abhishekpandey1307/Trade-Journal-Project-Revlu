import mongoose, { Document, Schema, Types } from 'mongoose';
import type { TradeSide } from '../../../shared/types.js';

export interface ITrade extends Document {
  userId: Types.ObjectId;
  symbol: string;
  side: TradeSide;
  entryPriceCents: number;
  exitPriceCents: number | null;
  quantity: number;
  entryDate: Date;
  exitDate: Date | null;
  tags: string[];
  notes: string;
  isDeleted: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const tradeSchema = new Schema<ITrade>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    symbol: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    side: {
      type: String,
      enum: ['BUY', 'SELL'],
      required: true,
    },
    entryPriceCents: {
      type: Number,
      required: true,
      min: 1,
    },
    exitPriceCents: {
      type: Number,
      default: null,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0.000001,
    },
    entryDate: {
      type: Date,
      required: true,
    },
    exitDate: {
      type: Date,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

export const TradeModel = mongoose.model<ITrade>('Trade', tradeSchema);
