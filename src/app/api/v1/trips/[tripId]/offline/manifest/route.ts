import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getTripById } from '@/features/trips/trips-service';
import { buildOfflineManifest } from '@/lib/offline/offline-service';

interface Context {
  params: Promise<{ tripId: string }>;
}

export async function GET(request: Request, { params }: Context) {
  const { tripId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, { status: 401 });
  }

  try {
    const trip = await getTripById(supabase, tripId, user.id);
    if (!trip) {
      return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Trip not found' } }, { status: 404 });
    }

    const manifest = buildOfflineManifest(trip, 5, 2, 12);
    return NextResponse.json({ data: manifest });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Offline manifest error';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: msg } }, { status: 500 });
  }
}
