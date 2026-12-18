// MongoDB schema and model for trades (prices stored in integer paise/cents + soft-delete flag).
import mongoose, { Schema } from 'mongoose';

const tradeSchema = new Schema(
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

export const TradeModel = mongoose.model('Trade', tradeSchema);
