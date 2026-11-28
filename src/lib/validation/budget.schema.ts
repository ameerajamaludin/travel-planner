import { z } from 'zod';

export const BudgetCategorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, 'Category name is required').max(100),
  target_minor: z.number().int().nonnegative().nullable().optional(),
  funding_bucket: z.enum(['baseline_prepaid', 'additional']).default('additional'),
  sort_order: z.number().int().default(0),
});

export const BudgetItemSchema = z.object({
  id: z.string().uuid().optional(),
  category_id: z.string().uuid(),
  title: z.string().trim().min(1, 'Item title is required').max(100),
  quantity: z.number().positive().default(1),
  unit_amount_minor: z.number().int().nonnegative().nullable().optional(),
  currency: z.string().length(3).toUpperCase().default('MYR'),
  payment_status: z.enum(['unpaid', 'prepaid', 'confirmed']).default('unpaid'),
  estimate_status: z.enum(['estimated', 'actual']).default('estimated'),
  notes: z.string().max(500).nullable().optional(),
  sort_order: z.number().int().default(0),
});

export const ExchangeRateSchema = z.object({
  krw_per_base: z.number().positive('Exchange rate must be positive'),
});

export type BudgetCategoryInput = z.infer<typeof BudgetCategorySchema>;
export type BudgetItemInput = z.infer<typeof BudgetItemSchema>;
export type ExchangeRateInput = z.infer<typeof ExchangeRateSchema>;
