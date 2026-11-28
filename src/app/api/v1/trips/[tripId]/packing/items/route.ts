import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getPackingItems, createPackingItem } from '@/features/packing/packing-service';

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
    const list = await getPackingItems(supabase, tripId, user.id);
    return NextResponse.json({ data: list });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error fetching packing items';
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: msg } }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: Context) {
  const { tripId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, { status: 401 });
  }

  try {
    const body = await request.json();
    const created = await createPackingItem(supabase, tripId, user.id, body);
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error creating packing item';
    return NextResponse.json({ error: { code: 'BAD_REQUEST', message: msg } }, { status: 400 });
  }
}
