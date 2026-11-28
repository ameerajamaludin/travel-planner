import type { Database } from '@/lib/supabase/database.types';

export type ProfileRow = Database['public']['Tables']['profiles']['Row'];
export type ProfileInsert = Database['public']['Tables']['profiles']['Insert'];
export type ProfileUpdate = Database['public']['Tables']['profiles']['Update'];

export interface ProfileDTO {
  userId: string;
  nationality: string | null;
  ageRange: string | null;
  gender: string | null;
  religion: string | null;
  baseCurrency: string;
  onboardingState: 'pending' | 'completed' | 'skipped';
  revision: number;
  createdAt: string;
  updatedAt: string;
}
