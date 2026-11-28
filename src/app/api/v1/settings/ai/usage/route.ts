import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, { status: 401 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: usage } = await (supabase.from('ai_usage') as any)
    .select('*')
    .eq('owner_id', user.id)
    .order('created_at', { ascending: false });

  let totalInputTokens = 0;
  let totalOutputTokens = 0;

  (usage || []).forEach((u: any) => {
    totalInputTokens += u.input_tokens || 0;
    totalOutputTokens += u.output_tokens || 0;
  });

  return NextResponse.json({
    data: {
      totalInputTokens,
      totalOutputTokens,
      callsCount: (usage || []).length,
      estimatedCostUsd: null, // Nullable when provider pricing is variable
      history: usage || [],
    },
  });
}
