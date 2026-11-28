import { z } from 'zod';

export const ProfileSchema = z.object({
  user_id: z.string().uuid(),
  nationality: z.string().trim().max(100).nullable().optional(),
  age_range: z.string().trim().max(50).nullable().optional(),
  gender: z.string().trim().max(50).nullable().optional(),
  religion: z.string().trim().max(50).nullable().optional(),
  base_currency: z.string().length(3).toUpperCase().default('MYR'),
  onboarding_state: z.enum(['pending', 'completed', 'skipped']).default('pending'),
  revision: z.number().int().positive().default(1),
});

export const UpdateProfileSchema = ProfileSchema.partial().omit({ user_id: true });

export type ProfileInput = z.infer<typeof ProfileSchema>;
export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
