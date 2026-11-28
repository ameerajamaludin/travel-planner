import type { SupabaseClient } from '@supabase/supabase-js';
import { createBooking } from '@/features/bookings/bookings-service';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function extractDocumentDraft(supabase: SupabaseClient<any, any, any>, tripId: string, ownerId: string, documentId: string) {
  // Mock/Spike PDF extraction draft creation with unknown fields set to null
  const extractedPayload = {
    title: 'Extracted Hotel Confirmation - Seoul Lotte Hotel',
    type: 'accommodation',
    dates: { checkIn: '2026-12-19', checkOut: '2026-12-24' },
    hotelName: 'Lotte Hotel Seoul',
    price: null, // Unknown price remains null (no payment inferred)
    currency: 'KRW',
    pageExcerpt: 'Page 1: Reservation confirmation number #LH-2026-8819',
  };

  const { data, error } = await supabase
    .from('booking_extractions')
    .insert({
      document_id: documentId,
      trip_id: tripId,
      owner_id: ownerId,
      extracted: extractedPayload,
      status: 'draft',
      model: 'gemini-3.6-flash',
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to create extraction draft: ${error.message}`);
  return data;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function confirmExtractionDraft(supabase: SupabaseClient<any, any, any>, extractionId: string, ownerId: string) {
  const { data: extraction, error } = await supabase
    .from('booking_extractions')
    .select('*')
    .eq('id', extractionId)
    .eq('owner_id', ownerId)
    .single();

  if (error || !extraction) throw new Error('Extraction draft not found');

  const draft = extraction.extracted as any;

  // Create confirmed booking from reviewed draft
  const booking = await createBooking(supabase, extraction.trip_id, ownerId, {
    title: draft.title || 'Confirmed Hotel Booking',
    type: draft.type || 'accommodation',
    payment_status: 'unpaid', // Payment not inferred from reservation document
    confirmation_status: 'confirmed',
    details: draft,
  });

  // Mark extraction status confirmed
  await supabase
    .from('booking_extractions')
    .update({ status: 'confirmed' })
    .eq('id', extractionId);

  return booking;
}
