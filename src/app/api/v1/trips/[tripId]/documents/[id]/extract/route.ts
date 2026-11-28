import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { extractDocumentDraft } from '@/features/bookings/extraction-service';

interface Context {
  params: Promise<{ tripId: string; id: string }>;
}

export async function POST(request: Request, { params }: Context) {
  const { tripId, id: documentId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, { status: 401 });
  }

  try {
    const draft = await extractDocumentDraft(supabase, tripId, user.id, documentId);
    return NextResponse.json({ data: draft }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Extraction error';
    return NextResponse.json({ error: { code: 'BAD_REQUEST', message: msg } }, { status: 400 });
  }
}
