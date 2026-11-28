import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { approveProposal } from '@/features/chat/proposal-service';

interface Context {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: Context) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, { status: 401 });
  }

  try {
    const result = await approveProposal(supabase, id, user.id);
    return NextResponse.json({ data: result });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to approve proposal';
    const isStale = msg.includes('STALE_REVISION');
    return NextResponse.json({ error: { code: isStale ? 'STALE_REVISION' : 'BAD_REQUEST', message: msg } }, { status: isStale ? 409 : 400 });
  }
}
