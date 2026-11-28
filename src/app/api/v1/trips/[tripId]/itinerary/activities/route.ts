import { NextResponse } from 'next/server';
import { createClient, createAdminClient } from '@/lib/supabase/server';
import { getItineraryDays, getItineraryActivities, createItineraryDay, createItineraryActivity } from '@/features/itinerary/itinerary-service';

interface Context {
  params: Promise<{ tripId: string }>;
}

export async function GET(request: Request, { params }: Context) {
  const { tripId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } }, { status: 401 });
  }

  try {
    const adminClient = createAdminClient();
    const client = adminClient || supabase;
    const days = await getItineraryDays(client, tripId, user.id);
    const activities = await getItineraryActivities(client, tripId, user.id);
    return NextResponse.json({ data: { days, activities } });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error fetching itinerary data';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: msg } }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: Context) {
  const { tripId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } }, { status: 401 });
  }

  try {
    const body = await request.json();
    const adminClient = createAdminClient();
    const client = adminClient || supabase;

    if (body.local_date) {
      const createdDay = await createItineraryDay(client, tripId, user.id, body);
      return NextResponse.json({ data: createdDay }, { status: 201 });
    }

    const createdActivity = await createItineraryActivity(client, tripId, user.id, body);
    return NextResponse.json({ data: createdActivity }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error creating itinerary item';
    return NextResponse.json({ error: { code: 'BAD_REQUEST', message: msg } }, { status: 400 });
  }
}

