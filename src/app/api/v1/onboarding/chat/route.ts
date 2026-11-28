import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, { status: 401 });
  }

  try {
    const { message } = await request.json();

    // Conversational onboarding response generator
    const reply = `Hi! I'm Dubu. Based on your message "${message}", I've drafted optional preferences for your Korea winter trip.`;

    const draft = {
      base_currency: 'MYR',
      nationality: 'Malaysian',
      religion: 'Halal preference',
      suggested_destinations: ['Seoul', 'Pyeongchang'],
    };

    return NextResponse.json({
      data: {
        reply,
        draft,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Onboarding chat failed';
    return NextResponse.json({ error: { code: 'BAD_REQUEST', message: msg } }, { status: 400 });
  }
}
