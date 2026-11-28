import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { confirmExtractionDraft } from '@/features/bookings/extraction-service';

interface Context {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: Context) {
  const { id: extractionId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, { status: 401 });
  }

  try {
    const booking = await confirmExtractionDraft(supabase, extractionId, user.id);
    return NextResponse.json({ data: booking });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Confirmation error';
    return NextResponse.json({ error: { code: 'BAD_REQUEST', message: msg } }, { status: 400 });
  }
}
