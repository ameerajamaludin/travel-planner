import { NextResponse } from 'next/server';
import { createClient, createAdminClient } from '@/lib/supabase/server';
import { calculateTripBudgetSummary, createBudgetCategory } from '@/features/budget/budget-service';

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
    const summary = await calculateTripBudgetSummary(client, tripId, user.id);
    return NextResponse.json({ data: summary });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error fetching budget';
    console.error('[GET /budget/categories Error]:', err);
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
    const created = await createBudgetCategory(client, tripId, user.id, body);
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error creating category';
    console.error('[POST /budget/categories Error]:', err);
    return NextResponse.json({ error: { code: 'BAD_REQUEST', message: msg } }, { status: 400 });
  }
}

