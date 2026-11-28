import { z } from 'zod';

export const BookingSchema = z.object({
  id: z.string().uuid().optional(),
  type: z.enum(['flight', 'accommodation', 'transport', 'tour', 'activity', 'other']),
  title: z.string().trim().min(1, 'Booking title is required').max(100),
  details: z.record(z.unknown()).default({}),
  payment_status: z.enum(['unpaid', 'prepaid', 'confirmed']).default('unpaid'),
  budget_item_id: z.string().uuid().nullable().optional(),
  confirmation_status: z.enum(['draft', 'confirmed', 'cancelled']).default('draft'),
});

export type BookingInput = z.infer<typeof BookingSchema>;
