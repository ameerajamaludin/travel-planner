import { describe, it, expect } from 'vitest';
import { ProfileSchema, UpdateProfileSchema } from '@/lib/validation/profile.schema';
import { mapProfileToDTO } from '@/features/profile/profile-service';
import type { ProfileRow } from '@/types/profile';

describe('Profile Validation & Service', () => {
  it('validates a complete profile input', () => {
    const input = {
      user_id: '11111111-1111-1111-1111-111111111111',
      nationality: 'Malaysian',
      age_range: '20-25',
      gender: 'prefer_not_to_say',
      religion: 'Halal preference',
      base_currency: 'MYR',
    };
    const result = ProfileSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it('allows optional demographics to be omitted or null', () => {
    const input = {
      user_id: '11111111-1111-1111-1111-111111111111',
      base_currency: 'MYR',
    };
    const result = ProfileSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it('maps ProfileRow to ProfileDTO correctly', () => {
    const row: ProfileRow = {
      user_id: '11111111-1111-1111-1111-111111111111',
      nationality: 'Malaysian',
      age_range: '20-25',
      gender: null,
      religion: 'Muslim',
      base_currency: 'MYR',
      onboarding_state: 'completed',
      revision: 1,
      created_at: '2026-11-28T00:00:00Z',
      updated_at: '2026-11-28T00:00:00Z',
    };

    const dto = mapProfileToDTO(row);
    expect(dto.userId).toBe(row.user_id);
    expect(dto.nationality).toBe('Malaysian');
    expect(dto.onboardingState).toBe('completed');
  });
});
