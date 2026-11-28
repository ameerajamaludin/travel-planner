import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { upsertProfile } from '@/features/profile/profile-service';
import { createTrip } from '@/features/trips/trips-service';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, { status: 401 });
  }

  try {
    const body = await request.json();

    const profile = await upsertProfile(supabase, user.id, {
      nationality: body.nationality,
      age_range: body.age_range,
      gender: body.gender,
      religion: body.religion,
      base_currency: body.base_currency || 'MYR',
      onboarding_state: 'completed',
    });

    let trip = null;
    if (body.trip_name) {
      trip = await createTrip(supabase, user.id, {
        name: body.trip_name,
        start_date: body.start_date || null,
        end_date: body.end_date || null,
        base_currency: body.base_currency || 'MYR',
        additional_funds_minor: body.additional_funds_minor || 0,
      });
    }

    return NextResponse.json({ data: { profile, trip } }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Confirmation failed';
    return NextResponse.json({ error: { code: 'BAD_REQUEST', message: msg } }, { status: 400 });
  }
}
