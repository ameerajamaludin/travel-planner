import type { SupabaseClient } from '@supabase/supabase-js';
import type { TripDTO, TripRow } from '@/types/trip';
import { CreateTripSchema, UpdateTripSchema, type CreateTripInput, type UpdateTripInput } from '@/lib/validation/trip.schema';
import { cache } from 'react';

export function mapTripToDTO(row: TripRow): TripDTO {
  return {
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    startDate: row.start_date,
    endDate: row.end_date,
    baseCurrency: row.base_currency,
    krwPerBase: row.krw_per_base ? Number(row.krw_per_base) : null,
    rateUpdatedAt: row.rate_updated_at,
    additionalFundsMinor: row.additional_funds_minor,
    status: row.status,
    revision: row.revision,
    preferenceOverrides: (row.preference_overrides as Record<string, unknown>) || {},
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getTrips = cache(async (
  supabase: SupabaseClient<any, any, any>,
  ownerId: string
): Promise<TripDTO[]> => {
  const { data, error } = await supabase
    .from('trips')
    .select('*')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Failed to fetch trips: ${error.message}`);
  }

  return ((data || []) as TripRow[]).map(mapTripToDTO);
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getTripById = cache(async (
  supabase: SupabaseClient<any, any, any>,
  tripId: string,
  ownerId: string
): Promise<TripDTO | null> => {
  const { data, error } = await supabase
    .from('trips')
    .select('*')
    .eq('id', tripId)
    .eq('owner_id', ownerId)
    .single();

  if (error || !data) {
    return null;
  }

  return mapTripToDTO(data as TripRow);
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createTrip(
  supabase: SupabaseClient<any, any, any>,
  ownerId: string,
  input: CreateTripInput
): Promise<TripDTO> {
  const validated = CreateTripSchema.parse(input);

  const payload = {
    owner_id: ownerId,
    name: validated.name,
    start_date: validated.start_date || null,
    end_date: validated.end_date || null,
    base_currency: validated.base_currency || 'MYR',
    additional_funds_minor: validated.additional_funds_minor || 0,
    status: 'active',
    revision: 1,
  };

  const { data, error } = await supabase
    .from('trips')
    .insert(payload as any)
    .select()
    .single();

  if (error || !data) {
    throw new Error(`Failed to create trip: ${error?.message || 'Unknown error'}`);
  }

  return mapTripToDTO(data as TripRow);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function updateTrip(
  supabase: SupabaseClient<any, any, any>,
  tripId: string,
  ownerId: string,
  input: UpdateTripInput
): Promise<TripDTO> {
  const validated = UpdateTripSchema.parse(input);

  const existing = await getTripById(supabase, tripId, ownerId);
  if (!existing) {
    throw new Error('Trip not found or access denied');
  }

  if (validated.expected_revision && validated.expected_revision !== existing.revision) {
    throw new Error(`Revision mismatch: expected ${validated.expected_revision}, got ${existing.revision}`);
  }

  const payload = {
    name: validated.name !== undefined ? validated.name : existing.name,
    start_date: validated.start_date !== undefined ? validated.start_date : existing.startDate,
    end_date: validated.end_date !== undefined ? validated.end_date : existing.endDate,
    base_currency: validated.base_currency !== undefined ? validated.base_currency : existing.baseCurrency,
    krw_per_base: validated.krw_per_base !== undefined ? validated.krw_per_base : existing.krwPerBase,
    additional_funds_minor: validated.additional_funds_minor !== undefined ? validated.additional_funds_minor : existing.additionalFundsMinor,
    status: validated.status !== undefined ? validated.status : existing.status,
    revision: existing.revision + 1,
  };

  const { data, error } = await supabase
    .from('trips')
    .update(payload as any)
    .eq('id', tripId)
    .eq('owner_id', ownerId)
    .select()
    .single();

  if (error || !data) {
    throw new Error(`Failed to update trip: ${error?.message || 'Unknown error'}`);
  }

  return mapTripToDTO(data as TripRow);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function deleteTrip(
  supabase: SupabaseClient<any, any, any>,
  tripId: string,
  ownerId: string
): Promise<boolean> {
  const { error } = await supabase
    .from('trips')
    .delete()
    .eq('id', tripId)
    .eq('owner_id', ownerId);

  if (error) {
    throw new Error(`Failed to delete trip: ${error.message}`);
  }

  return true;
}

