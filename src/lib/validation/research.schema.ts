import { z } from 'zod';

export const ResearchCollectionSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, 'Collection name is required').max(100),
  sort_order: z.number().int().default(0),
});

export const ResearchItemSchema = z.object({
  id: z.string().uuid().optional(),
  collection_id: z.string().uuid().nullable().optional(),
  title: z.string().trim().min(1, 'Item title is required').max(150),
  summary: z.string().max(1000).nullable().optional(),
  url: z.string().url('Must be a valid HTTPS URL').nullable().optional(),
  language: z.string().default('en'),
  verified_at: z.string().nullable().optional(),
  freshness_type: z.string().default('restaurants'),
  estimated_price: z.record(z.unknown()).nullable().optional(),
  notes: z.string().max(1000).nullable().optional(),
});

export type ResearchCollectionInput = z.infer<typeof ResearchCollectionSchema>;
export type ResearchItemInput = z.infer<typeof ResearchItemSchema>;
