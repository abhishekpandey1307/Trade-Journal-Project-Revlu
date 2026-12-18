// Zod validation rules for creating and updating trades (prices, quantity, and dates).
import { z } from 'zod';

const validDateString = z
  .string()
  .min(1, 'Date is required')
  .refine((val) => !Number.isNaN(Date.parse(val)), 'Enter a valid date');

const optionalDateString = z
  .string()
  .refine((val) => !Number.isNaN(Date.parse(val)), 'Enter a valid date')
  .nullable()
  .optional();

export const createTradeSchema = z
  .object({
    symbol: z
      .string()
      .trim()
      .min(1, 'Symbol is required')
      .max(20, 'Symbol must be 20 characters or fewer'),
    side: z.enum(['BUY', 'SELL'], {
      errorMap: () => ({ message: 'Side must be BUY or SELL' }),
    }),
    entryPriceCents: z
      .number({ invalid_type_error: 'Entry price must be a number' })
      .int('Entry price must be an integer in paise/cents')
      .positive('Entry price must be greater than 0'),
    exitPriceCents: z
      .number({ invalid_type_error: 'Exit price must be a number' })
      .int('Exit price must be an integer in paise/cents')
      .positive('Exit price must be greater than 0')
      .nullable()
      .optional(),
    quantity: z
      .number({ invalid_type_error: 'Quantity must be a number' })
      .positive('Quantity must be greater than 0'),
    entryDate: validDateString,
    exitDate: optionalDateString,
    tags: z
      .array(z.string().trim().min(1).max(30))
      .max(10, 'Maximum 10 tags allowed')
      .optional()
      .default([]),
    notes: z.string().trim().max(1000, 'Notes must be 1000 characters or fewer').optional().default(''),
  })
  .superRefine((data, ctx) => {
    if (data.exitDate && Date.parse(data.exitDate) < Date.parse(data.entryDate)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['exitDate'],
        message: 'Exit date cannot be before entry date',
      });
    }
  });

export const updateTradeSchema = z
  .object({
    symbol: z
      .string()
      .trim()
      .min(1, 'Symbol is required')
      .max(20, 'Symbol must be 20 characters or fewer')
      .optional(),
    side: z
      .enum(['BUY', 'SELL'], {
        errorMap: () => ({ message: 'Side must be BUY or SELL' }),
      })
      .optional(),
    entryPriceCents: z
      .number({ invalid_type_error: 'Entry price must be a number' })
      .int('Entry price must be an integer in paise/cents')
      .positive('Entry price must be greater than 0')
      .optional(),
    exitPriceCents: z
      .number({ invalid_type_error: 'Exit price must be a number' })
      .int('Exit price must be an integer in paise/cents')
      .positive('Exit price must be greater than 0')
      .nullable()
      .optional(),
    quantity: z
      .number({ invalid_type_error: 'Quantity must be a number' })
      .positive('Quantity must be greater than 0')
      .optional(),
    entryDate: validDateString.optional(),
    exitDate: optionalDateString,
    tags: z.array(z.string().trim().min(1).max(30)).max(10, 'Maximum 10 tags allowed').optional(),
    notes: z.string().trim().max(1000, 'Notes must be 1000 characters or fewer').optional(),
  })
  .superRefine((data, ctx) => {
    if (data.entryDate && data.exitDate && Date.parse(data.exitDate) < Date.parse(data.entryDate)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['exitDate'],
        message: 'Exit date cannot be before entry date',
      });
    }
  });
