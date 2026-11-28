import { z } from 'zod';

export const DestinationSchema = z.object({
  id: z.string().uuid().optional(),
  name_en: z.string().trim().min(1, 'Destination name in English is required').max(100),
  name_ko: z.string().trim().max(100).nullable().optional(),
  arrival_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  departure_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  sort_order: z.number().int().default(0),
});

export const SegmentSchema = z.object({
  id: z.string().uuid().optional(),
  type: z.enum(['flight', 'train', 'bus', 'ferry', 'other']).default('flight'),
  origin: z.string().trim().min(1, 'Origin is required').max(100),
  destination: z.string().trim().min(1, 'Destination is required').max(100),
  depart_local: z.string().nullable().optional(),
  depart_zone: z.string().default('Asia/Kuala_Lumpur'),
  arrive_local: z.string().nullable().optional(),
  arrive_zone: z.string().default('Asia/Seoul'),
  booking_id: z.string().uuid().nullable().optional(),
  sort_order: z.number().int().default(0),
});

export type DestinationInput = z.infer<typeof DestinationSchema>;
export type SegmentInput = z.infer<typeof SegmentSchema>;
