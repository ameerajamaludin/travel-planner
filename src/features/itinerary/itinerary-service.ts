import type { SupabaseClient } from '@supabase/supabase-js';
import { ItineraryActivitySchema, ItineraryDaySchema, type ItineraryActivityInput, type ItineraryDayInput } from '@/lib/validation/itinerary.schema';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getItineraryDays(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string) {
  const { data, error } = await supabase
    .from('itinerary_days')
    .select('*')
    .eq('trip_id', tripId)
    .eq('owner_id', ownerId)
    .order('local_date', { ascending: true });

  if (error) throw new Error(`Failed to fetch itinerary days: ${error.message}`);
  return data || [];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createItineraryDay(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string, input: ItineraryDayInput) {
  const validated = ItineraryDaySchema.parse(input);
  const { data, error } = await supabase
    .from('itinerary_days')
    .insert({
      trip_id: tripId,
      owner_id: ownerId,
      local_date: validated.local_date,
      title: validated.title ?? null,
      notes: validated.notes ?? null,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to create itinerary day: ${error.message}`);
  return data;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getItineraryActivities(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string) {
  const { data, error } = await supabase
    .from('itinerary_activities')
    .select('*')
    .eq('trip_id', tripId)
    .eq('owner_id', ownerId)
    .order('sort_order', { ascending: true });

  if (error) throw new Error(`Failed to fetch activities: ${error.message}`);
  return data || [];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createItineraryActivity(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string, input: ItineraryActivityInput) {
  const validated = ItineraryActivitySchema.parse(input);
  const { data, error } = await supabase
    .from('itinerary_activities')
    .insert({
      trip_id: tripId,
      owner_id: ownerId,
      day_id: validated.day_id,
      title: validated.title,
      name_ko: validated.name_ko ?? null,
      start_local: validated.start_local ?? null,
      end_local: validated.end_local ?? null,
      timezone: validated.timezone,
      category: validated.category,
      address: validated.address ?? null,
      latitude: validated.latitude ?? null,
      longitude: validated.longitude ?? null,
      transport_notes: validated.transport_notes ?? null,
      booking_id: validated.booking_id ?? null,
      budget_item_id: validated.budget_item_id ?? null,
      notes: validated.notes ?? null,
      sort_order: validated.sort_order,
      dietary_status: validated.dietary_status ?? null,
      cost_minor: validated.cost_minor ?? null,
      currency: validated.currency ?? 'MYR',
      booking_link: validated.booking_link ?? null,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to create activity: ${error.message}`);
  return data;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function updateItineraryActivity(supabase: SupabaseClient<any, any, any>, tripId: string, activityId: string, ownerId: string, input: Partial<ItineraryActivityInput>) {
  const validated = ItineraryActivitySchema.partial().parse(input);
  const updatePayload: Record<string, any> = {};
  if (validated.day_id !== undefined) updatePayload.day_id = validated.day_id;
  if (validated.title !== undefined) updatePayload.title = validated.title;
  if (validated.name_ko !== undefined) updatePayload.name_ko = validated.name_ko;
  if (validated.start_local !== undefined) updatePayload.start_local = validated.start_local;
  if (validated.end_local !== undefined) updatePayload.end_local = validated.end_local;
  if (validated.timezone !== undefined) updatePayload.timezone = validated.timezone;
  if (validated.category !== undefined) updatePayload.category = validated.category;
  if (validated.address !== undefined) updatePayload.address = validated.address;
  if (validated.latitude !== undefined) updatePayload.latitude = validated.latitude;
  if (validated.longitude !== undefined) updatePayload.longitude = validated.longitude;
  if (validated.transport_notes !== undefined) updatePayload.transport_notes = validated.transport_notes;
  if (validated.booking_id !== undefined) updatePayload.booking_id = validated.booking_id;
  if (validated.budget_item_id !== undefined) updatePayload.budget_item_id = validated.budget_item_id;
  if (validated.notes !== undefined) updatePayload.notes = validated.notes;
  if (validated.cost_minor !== undefined) updatePayload.cost_minor = validated.cost_minor;
  if (validated.currency !== undefined) updatePayload.currency = validated.currency;
  if (validated.booking_link !== undefined) updatePayload.booking_link = validated.booking_link;
  if (validated.sort_order !== undefined) updatePayload.sort_order = validated.sort_order;
  if (validated.dietary_status !== undefined) updatePayload.dietary_status = validated.dietary_status;

  const { data, error } = await supabase
    .from('itinerary_activities')
    .update(updatePayload)
    .eq('id', activityId)
    .eq('trip_id', tripId)
    .eq('owner_id', ownerId)
    .select()
    .single();

  if (error) throw new Error(`Failed to update activity: ${error.message}`);
  return data;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function deleteItineraryActivity(supabase: SupabaseClient<any, any, any>, tripId: string, activityId: string, ownerId: string) {
  const { error } = await supabase
    .from('itinerary_activities')
    .delete()
    .eq('id', activityId)
    .eq('trip_id', tripId)
    .eq('owner_id', ownerId);

  if (error) throw new Error(`Failed to delete activity: ${error.message}`);
  return true;
}
