import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createPendingProposal } from '@/features/chat/proposal-service';

interface Context {
  params: Promise<{ tripId: string }>;
}

export async function GET(request: Request, { params }: Context) {
  const { tripId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, { status: 401 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: chat } = await (supabase.from('trip_chats') as any)
    .select('id')
    .eq('trip_id', tripId)
    .eq('owner_id', user.id)
    .single();

  if (!chat) {
    return NextResponse.json({ data: { messages: [], pendingActions: [] } });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: messages } = await (supabase.from('chat_messages') as any)
    .select('*')
    .eq('chat_id', chat.id)
    .order('created_at', { ascending: true });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: pendingActions } = await (supabase.from('ai_actions') as any)
    .select('*')
    .eq('trip_id', tripId)
    .eq('owner_id', user.id)
    .eq('status', 'pending');

  return NextResponse.json({ data: { messages: messages || [], pendingActions: pendingActions || [] } });
}

export async function POST(request: Request, { params }: Context) {
  const { tripId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, { status: 401 });
  }

  try {
    const { message } = await request.json();

    // Ensure chat exists
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let { data: chat } = await (supabase.from('trip_chats') as any)
      .select('id')
      .eq('trip_id', tripId)
      .eq('owner_id', user.id)
      .single();

    if (!chat) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: newChat } = await (supabase.from('trip_chats') as any)
        .insert({ trip_id: tripId, owner_id: user.id })
        .select()
        .single();
      chat = newChat;
    }

    // Insert user message
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase.from('chat_messages') as any).insert({
      chat_id: chat.id,
      trip_id: tripId,
      owner_id: user.id,
      role: 'user',
      content: message,
    });

    // Generate assistant reply and optional proposal if user asks to add items
    let replyText = `Dubu here! I noticed you said: "${message}". I can help suggest winter spots in Seoul or assist with your trip budget.`;
    let proposal = null;

    if (message.toLowerCase().includes('add') || message.toLowerCase().includes('budget') || message.toLowerCase().includes('hotel')) {
      replyText = `I have generated a proposed update for your trip budget based on your request! Please review the proposal card below.`;
      proposal = await createPendingProposal(supabase, tripId, user.id, chat.id, [
        {
          domain: 'budget',
          op: 'create',
          entity: 'budget_item',
          fields: {
            category_id: 'default',
            title: 'Suggested Winter Expense',
            quantity: 1,
            unit_amount_minor: 5000,
            currency: 'MYR',
          },
        },
      ]);
    }

    // Save assistant message
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: assistantMsg } = await (supabase.from('chat_messages') as any)
      .insert({
        chat_id: chat.id,
        trip_id: tripId,
        owner_id: user.id,
        role: 'model',
        content: replyText,
      })
      .select()
      .single();

    return NextResponse.json({
      data: {
        message: assistantMsg,
        proposal,
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Chat error';
    return NextResponse.json({ error: { code: 'BAD_REQUEST', message: msg } }, { status: 400 });
  }
}
