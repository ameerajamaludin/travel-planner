import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { updateItineraryActivity, deleteItineraryActivity } from '@/features/itinerary/itinerary-service';

interface Context {
  params: Promise<{ tripId: string; id: string }>;
}

export async function PATCH(request: Request, { params }: Context) {
  const { tripId, id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } }, { status: 401 });
  }

  try {
    const body = await request.json();
    const updated = await updateItineraryActivity(supabase, tripId, id, user.id, body);
    return NextResponse.json({ data: updated });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error updating activity';
    return NextResponse.json({ error: { code: 'BAD_REQUEST', message: msg } }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: Context) {
  const { tripId, id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } }, { status: 401 });
  }

  try {
    // Use the authenticated request client so the existing owner RLS policy
    // remains an active enforcement layer for this destructive mutation.
    await deleteItineraryActivity(supabase, tripId, id, user.id);
    return NextResponse.json({ data: { success: true } });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error deleting activity';
    return NextResponse.json({ error: { code: 'BAD_REQUEST', message: msg } }, { status: 400 });
  }
}