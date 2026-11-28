import { z } from 'zod';

export const PackingCategorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, 'Category name is required').max(100),
  sort_order: z.number().int().default(0),
});

export const PackingItemSchema = z.object({
  id: z.string().uuid().optional(),
  category_id: z.string().uuid(),
  title: z.string().trim().min(1, 'Item title is required').max(100),
  quantity: z.number().int().positive().default(1),
  priority: z.enum(['high', 'medium', 'low']).default('medium'),
  packed: z.boolean().default(false),
  purchase_required: z.boolean().default(false),
  budget_item_id: z.string().uuid().nullable().optional(),
  notes: z.string().max(500).nullable().optional(),
});

export type PackingCategoryInput = z.infer<typeof PackingCategorySchema>;
export type PackingItemInput = z.infer<typeof PackingItemSchema>;
