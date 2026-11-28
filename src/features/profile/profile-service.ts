import type { SupabaseClient } from '@supabase/supabase-js';
import type { ProfileDTO, ProfileRow } from '@/types/profile';
import { UpdateProfileSchema, type UpdateProfileInput } from '@/lib/validation/profile.schema';

export function mapProfileToDTO(row: ProfileRow): ProfileDTO {
  return {
    userId: row.user_id,
    nationality: row.nationality,
    ageRange: row.age_range,
    gender: row.gender,
    religion: row.religion,
    baseCurrency: row.base_currency,
    onboardingState: row.onboarding_state,
    revision: row.revision,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getProfile(
  supabase: SupabaseClient<any, any, any>,
  userId: string
): Promise<ProfileDTO | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error || !data) {
    return null;
  }

  return mapProfileToDTO(data as ProfileRow);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function upsertProfile(
  supabase: SupabaseClient<any, any, any>,
  userId: string,
  input: UpdateProfileInput
): Promise<ProfileDTO> {
  const validated = UpdateProfileSchema.parse(input);

  const existing = await getProfile(supabase, userId);
  const currentRevision = existing ? existing.revision : 0;

  const payload = {
    user_id: userId,
    nationality: validated.nationality !== undefined ? validated.nationality : existing?.nationality ?? null,
    age_range: validated.age_range !== undefined ? validated.age_range : existing?.ageRange ?? null,
    gender: validated.gender !== undefined ? validated.gender : existing?.gender ?? null,
    religion: validated.religion !== undefined ? validated.religion : existing?.religion ?? null,
    base_currency: validated.base_currency || existing?.baseCurrency || 'MYR',
    onboarding_state: validated.onboarding_state || existing?.onboardingState || 'completed',
    revision: currentRevision + 1,
  };

  const { data, error } = await supabase
    .from('profiles')
    .upsert(payload as any)
    .select()
    .single();

  if (error || !data) {
    throw new Error(`Failed to save profile: ${error?.message || 'Unknown error'}`);
  }

  return mapProfileToDTO(data as ProfileRow);
}

