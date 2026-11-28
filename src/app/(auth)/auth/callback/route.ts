import { NextResponse } from 'next/server';
import { createClient, createAdminClient } from '@/lib/supabase/server';
import { getTripById } from '@/features/trips/trips-service';
import { cookies } from 'next/headers';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');

  if (code) {
    const supabase = await createClient();
    const { data: authData, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && authData?.user) {
      try {
        const cookieStore = await cookies();
        const lastTripId = cookieStore.get(`last_trip_${authData.user.id}`)?.value;

        if (lastTripId) {
          const adminClient = createAdminClient();
          const client = adminClient || supabase;
          const trip = await getTripById(client, lastTripId, authData.user.id);
          if (trip) {
            return NextResponse.redirect(`${origin}/trips/${lastTripId}/overview`);
          }
        }
      } catch {
        // Fall back to /trips
      }

      return NextResponse.redirect(`${origin}/trips`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}

