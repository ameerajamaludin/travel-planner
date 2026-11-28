import { NextResponse } from 'next/server';
import { createClient, createAdminClient } from '@/lib/supabase/server';
import { getTripById } from '@/features/trips/trips-service';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: { message: 'Unauthorized' } }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const tripId = typeof body?.tripId === 'string' ? body.tripId : null;

    if (!tripId) {
      return NextResponse.json({ error: { message: 'Missing tripId' } }, { status: 400 });
    }

    const adminClient = createAdminClient();
    const client = adminClient || supabase;
    const trip = await getTripById(client, tripId, user.id);

    if (!trip) {
      return NextResponse.json({ error: { message: 'Trip not found or unauthorized' } }, { status: 404 });
    }

    const cookieStore = await cookies();
    cookieStore.set(`last_trip_${user.id}`, tripId, {
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });

    return NextResponse.json({ data: { success: true, tripId } });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to persist active trip';
    return NextResponse.json({ error: { message: msg } }, { status: 500 });
  }
}
