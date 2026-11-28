import { NextResponse } from 'next/server';
import { createClient, createAdminClient } from '@/lib/supabase/server';
import { ExchangeRateSchema } from '@/lib/validation/budget.schema';

interface Context {
  params: Promise<{ tripId: string }>;
}

export async function PATCH(request: Request, { params }: Context) {
  const { tripId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } }, { status: 401 });
  }

  try {
    const body = await request.json();
    const validated = ExchangeRateSchema.parse(body);

    const payload = {
      krw_per_base: validated.krw_per_base,
      rate_updated_at: new Date().toISOString(),
    };

    const adminClient = createAdminClient();
    const client = adminClient || supabase;

    const { data, error } = await client
      .from('trips')
      .update(payload)
      .eq('id', tripId)
      .eq('owner_id', user.id)
      .select()
      .single();

    if (error) throw new Error(error.message);

    return NextResponse.json({ data });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error updating exchange rate';
    console.error('[PATCH /budget/exchange-rate Error]:', err);
    return NextResponse.json({ error: { code: 'BAD_REQUEST', message: msg } }, { status: 400 });
  }
}


