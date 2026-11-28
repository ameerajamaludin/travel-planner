import { z } from 'zod';

export const ItineraryActivitySchema = z.object({
  id: z.string().uuid().optional(),
  day_id: z.string().uuid(),
  title: z.string().trim().min(1, 'Activity title is required').max(100),
  name_ko: z.string().trim().max(100).nullable().optional(),
  start_local: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, 'Time must be HH:MM').nullable().optional(),
  end_local: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, 'Time must be HH:MM').nullable().optional(),
  timezone: z.string().default('Asia/Seoul'),
  category: z.string().default('sightseeing'),
  address: z.string().max(200).nullable().optional(),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
  transport_notes: z.string().max(300).nullable().optional(),
  booking_id: z.string().uuid().nullable().optional(),
  budget_item_id: z.string().uuid().nullable().optional(),
  notes: z.string().max(500).nullable().optional(),
  sort_order: z.number().int().default(0),
  dietary_status: z.string().nullable().optional(),
  cost_minor: z.number().int().nullable().optional(),
  currency: z.enum(['MYR', 'KRW']).default('MYR').optional(),
  booking_link: z.string().url('Booking link must be a valid URL').nullable().optional(),
});

export const ItineraryDaySchema = z.object({
  id: z.string().uuid().optional(),
  local_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  title: z.string().max(100).nullable().optional(),
  notes: z.string().max(500).nullable().optional(),
});

export type ItineraryActivityInput = z.infer<typeof ItineraryActivitySchema>;
export type ItineraryDayInput = z.infer<typeof ItineraryDaySchema>;
