import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getProfile, upsertProfile } from '@/features/profile/profile-service';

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
    const profile = await getProfile(supabase, user.id);
    return NextResponse.json({
      data: {
        ...profile,
        email: user.email,
      },
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Failed to fetch profile';
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: msg } },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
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
    const updated = await upsertProfile(supabase, user.id, body);
    return NextResponse.json({ data: updated });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Invalid profile payload';
    return NextResponse.json(
      { error: { code: 'BAD_REQUEST', message: msg } },
      { status: 400 }
    );
  }
}
