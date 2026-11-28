import { NextResponse } from 'next/server';
import { createClient, createAdminClient } from '@/lib/supabase/server';
import { getTripById, updateTrip, deleteTrip } from '@/features/trips/trips-service';

interface Context {
  params: Promise<{ tripId: string }>;
}

export async function GET(request: Request, { params }: Context) {
  const { tripId } = await params;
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
    const trip = await getTripById(client, tripId, user.id);
    if (!trip) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Trip not found or access denied' } },
        { status: 404 }
      );
    }
    return NextResponse.json({ data: trip });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to fetch trip';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: msg } },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, { params }: Context) {
  const { tripId } = await params;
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
    const updated = await updateTrip(client, tripId, user.id, body);
    return NextResponse.json({ data: updated, revision: updated.revision });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to update trip';
    const status = msg.includes('Revision mismatch') ? 409 : 400;
    return NextResponse.json(
      { error: { code: status === 409 ? 'STALE_REVISION' : 'BAD_REQUEST', message: msg } },
      { status }
    );
  }
}

export async function DELETE(request: Request, { params }: Context) {
  const { tripId } = await params;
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
    await deleteTrip(client, tripId, user.id);
    return NextResponse.json({ data: { success: true } });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to delete trip';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: msg } },
      { status: 500 }
    );
  }
}

