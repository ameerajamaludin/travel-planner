import type { SupabaseClient } from '@supabase/supabase-js';
import { DestinationSchema, SegmentSchema, type DestinationInput, type SegmentInput } from '@/lib/validation/destination.schema';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getDestinations(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string) {
  const { data, error } = await supabase
    .from('trip_destinations')
    .select('*')
    .eq('trip_id', tripId)
    .eq('owner_id', ownerId)
    .order('sort_order', { ascending: true });

  if (error) throw new Error(`Failed to fetch destinations: ${error.message}`);
  return data || [];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createDestination(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string, input: DestinationInput) {
  const validated = DestinationSchema.parse(input);
  const { data, error } = await supabase
    .from('trip_destinations')
    .insert({
      trip_id: tripId,
      owner_id: ownerId,
      name_en: validated.name_en,
      name_ko: validated.name_ko ?? null,
      arrival_date: validated.arrival_date ?? null,
      departure_date: validated.departure_date ?? null,
      sort_order: validated.sort_order,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to create destination: ${error.message}`);
  return data;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getSegments(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string) {
  const { data, error } = await supabase
    .from('trip_segments')
    .select('*')
    .eq('trip_id', tripId)
    .eq('owner_id', ownerId)
    .order('sort_order', { ascending: true });

  if (error) throw new Error(`Failed to fetch segments: ${error.message}`);
  return data || [];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createSegment(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string, input: SegmentInput) {
  const validated = SegmentSchema.parse(input);
  const { data, error } = await supabase
    .from('trip_segments')
    .insert({
      trip_id: tripId,
      owner_id: ownerId,
      type: validated.type,
      origin: validated.origin,
      destination: validated.destination,
      depart_local: validated.depart_local ?? null,
      depart_zone: validated.depart_zone,
      arrive_local: validated.arrive_local ?? null,
      arrive_zone: validated.arrive_zone,
      booking_id: validated.booking_id ?? null,
      sort_order: validated.sort_order,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to create segment: ${error.message}`);
  return data;
}
