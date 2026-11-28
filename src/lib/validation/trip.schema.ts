import { z } from 'zod';

export const BaseTripObject = z.object({
  name: z.string().trim().min(1, 'Trip name is required').max(100),
  start_date: z
    .preprocess((val) => (val === '' ? null : val), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD').nullable())
    .optional(),
  end_date: z
    .preprocess((val) => (val === '' ? null : val), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD').nullable())
    .optional(),
  base_currency: z.string().length(3).toUpperCase().default('MYR'),
  additional_funds_minor: z.number().int().nonnegative().default(0),
});

export const CreateTripSchema = BaseTripObject.refine(
  (data) => {
    if (data.start_date && data.end_date) {
      return new Date(data.end_date) >= new Date(data.start_date);
    }
    return true;
  },
  {
    message: 'End date must be on or after start date',
    path: ['end_date'],
  }
);

export const TripSchema = BaseTripObject.extend({
  id: z.string().uuid().optional(),
  owner_id: z.string().uuid(),
  krw_per_base: z.number().positive().nullable().optional(),
  status: z.enum(['active', 'archived']).default('active'),
  revision: z.number().int().positive().default(1),
  preference_overrides: z.record(z.unknown()).default({}),
}).refine(
  (data) => {
    if (data.start_date && data.end_date) {
      return new Date(data.end_date) >= new Date(data.start_date);
    }
    return true;
  },
  {
    message: 'End date must be on or after start date',
    path: ['end_date'],
  }
);

export const UpdateTripSchema = BaseTripObject.partial().extend({
  krw_per_base: z.number().positive().nullable().optional(),
  status: z.enum(['active', 'archived']).optional(),
  expected_revision: z.number().int().positive().optional(),
});

export type TripInput = z.infer<typeof TripSchema>;
export type CreateTripInput = z.infer<typeof CreateTripSchema>;
export type UpdateTripInput = z.infer<typeof UpdateTripSchema>;

