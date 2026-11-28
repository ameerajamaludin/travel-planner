import { NextResponse } from 'next/server';
import { createClient, createAdminClient } from '@/lib/supabase/server';
import { getBudgetItems, createBudgetItem } from '@/features/budget/budget-service';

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
    const items = await getBudgetItems(client, tripId, user.id);
    return NextResponse.json({ data: items });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error fetching budget items';
    console.error('[GET /budget/items Error]:', err);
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
    const created = await createBudgetItem(client, tripId, user.id, body);
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error creating budget item';
    console.error('[POST /budget/items Error]:', err);
    return NextResponse.json({ error: { code: 'BAD_REQUEST', message: msg } }, { status: 400 });
  }
}

