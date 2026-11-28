import type { Database } from '@/lib/supabase/database.types';

export type TripRow = Database['public']['Tables']['trips']['Row'];
export type TripInsert = Database['public']['Tables']['trips']['Insert'];
export type TripUpdate = Database['public']['Tables']['trips']['Update'];

export interface TripDTO {
  id: string;
  ownerId: string;
  name: string;
  startDate: string | null;
  endDate: string | null;
  baseCurrency: string;
  krwPerBase: number | null;
  rateUpdatedAt: string | null;
  additionalFundsMinor: number;
  status: 'active' | 'archived';
  revision: number;
  preferenceOverrides: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}
