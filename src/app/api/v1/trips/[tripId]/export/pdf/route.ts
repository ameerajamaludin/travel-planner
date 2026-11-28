import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getTripById } from '@/features/trips/trips-service';
import { generatePrintHtml } from '@/lib/pdf/pdf-generator';

interface Context {
  params: Promise<{ tripId: string }>;
}

export async function POST(request: Request, { params }: Context) {
  const { tripId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const trip = await getTripById(supabase, tripId, user.id);

    if (!trip) {
      return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Trip not found' } }, { status: 404 });
    }

    const html = generatePrintHtml({
      tripName: trip.name,
      startDate: trip.startDate,
      endDate: trip.endDate,
      includeSensitiveRefs: body.includeSensitiveRefs || false,
    });

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'PDF export failed';
    return NextResponse.json({ error: { code: 'BAD_REQUEST', message: msg } }, { status: 400 });
  }
}
