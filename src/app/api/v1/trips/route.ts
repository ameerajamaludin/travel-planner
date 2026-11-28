import { NextResponse } from 'next/server';
import { createClient, createAdminClient } from '@/lib/supabase/server';
import { getTrips, createTrip } from '@/features/trips/trips-service';
import { z } from 'zod';

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
      { status: 401 }
    );
  }

  try {
    const adminClient = createAdminClient();
    const client = adminClient || supabase;
    const trips = await getTrips(client, user.id);
    return NextResponse.json({ data: trips });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to fetch trips';
    console.error('[GET /api/v1/trips Error]:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: msg } },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: { code: 'UNAUTHORIZED', message: 'Authentication required' } },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const adminClient = createAdminClient();
    const client = adminClient || supabase;
    const newTrip = await createTrip(client, user.id, body);
    return NextResponse.json({ data: newTrip }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: { code: 'BAD_REQUEST', message: error.errors[0]?.message || 'Invalid trip payload' } },
        { status: 400 }
      );
    }
    const msg = error instanceof Error ? error.message : 'Failed to create trip';
    console.error('[POST /api/v1/trips Error]:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: msg } },
      { status: 500 }
    );
  }
}


