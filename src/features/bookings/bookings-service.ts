import type { SupabaseClient } from '@supabase/supabase-js';
import { BookingSchema, type BookingInput } from '@/lib/validation/booking.schema';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getBookings(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string) {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('trip_id', tripId)
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Failed to fetch bookings: ${error.message}`);
  return data || [];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createBooking(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string, input: BookingInput) {
  const validated = BookingSchema.parse(input);
  const { data, error } = await supabase
    .from('bookings')
    .insert({
      trip_id: tripId,
      owner_id: ownerId,
      type: validated.type,
      title: validated.title,
      details: validated.details,
      payment_status: validated.payment_status,
      budget_item_id: validated.budget_item_id ?? null,
      confirmation_status: validated.confirmation_status,
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to create booking: ${error.message}`);
  return data;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function createDocumentRecord(
  supabase: SupabaseClient<any, any, any>,
  tripId: string,
  ownerId: string,
  fileInfo: { bookingId?: string; objectPath: string; filename: string; sizeBytes: number; mime: string }
) {
  const { data, error } = await supabase
    .from('booking_documents')
    .insert({
      trip_id: tripId,
      owner_id: ownerId,
      booking_id: fileInfo.bookingId ?? null,
      object_path: fileInfo.objectPath,
      filename: fileInfo.filename,
      size_bytes: fileInfo.sizeBytes,
      mime: fileInfo.mime,
      upload_status: 'ready',
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to record booking document: ${error.message}`);
  return data;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function getBookingDocuments(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string) {
  const { data, error } = await supabase
    .from('booking_documents')
    .select('*')
    .eq('trip_id', tripId)
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Failed to fetch booking documents: ${error.message}`);
  return data || [];
}
