import { NextResponse } from 'next/server';
import { createClient, createAdminClient } from '@/lib/supabase/server';
import { updateBudgetCategory, deleteBudgetCategory } from '@/features/budget/budget-service';

interface Context {
  params: Promise<{ tripId: string; id: string }>;
}

export async function PATCH(request: Request, { params }: Context) {
  const { tripId, id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } }, { status: 401 });
  }

  try {
    const body = await request.json();
    const adminClient = createAdminClient();
    const client = adminClient || supabase;
    const updated = await updateBudgetCategory(client, tripId, id, user.id, body);
    return NextResponse.json({ data: updated });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error updating category';
    console.error('[PATCH /budget/categories/[id] Error]:', err);
    return NextResponse.json({ error: { code: 'BAD_REQUEST', message: msg } }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: Context) {
  const { tripId, id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } }, { status: 401 });
  }

  try {
    const adminClient = createAdminClient();
    const client = adminClient || supabase;
    await deleteBudgetCategory(client, tripId, id, user.id);
    return NextResponse.json({ data: { success: true } });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error deleting category';
    console.error('[DELETE /budget/categories/[id] Error]:', err);
    return NextResponse.json({ error: { code: 'BAD_REQUEST', message: msg } }, { status: 400 });
  }
}
