import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { encryptApiKey, decryptApiKey } from '@/lib/ai/crypto-service';

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, { status: 401 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: cred } = await (supabase.from('user_ai_credentials') as any)
    .select('model, validated_at, key_version')
    .eq('user_id', user.id)
    .single();

  if (!cred) {
    return NextResponse.json({ data: { hasKey: false } });
  }

  return NextResponse.json({
    data: {
      hasKey: true,
      model: cred.model,
      validatedAt: cred.validated_at,
      keyVersion: cred.key_version,
    },
  });
}

export async function PUT(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, { status: 401 });
  }

  try {
    const { apiKey, model = 'gemini-3.6-flash' } = await request.json();

    if (!apiKey) {
      return NextResponse.json({ error: { code: 'BAD_REQUEST', message: 'API key is required' } }, { status: 400 });
    }

    const encrypted = encryptApiKey(apiKey);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('user_ai_credentials') as any).upsert({
      user_id: user.id,
      ciphertext: encrypted.ciphertext,
      nonce: encrypted.nonce,
      tag: encrypted.tag,
      key_version: encrypted.keyVersion,
      model,
      validated_at: new Date().toISOString(),
    });

    if (error) throw new Error(error.message);

    return NextResponse.json({ data: { hasKey: true, model } });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error saving key';
    return NextResponse.json({ error: { code: 'BAD_REQUEST', message: msg } }, { status: 400 });
  }
}

export async function DELETE() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, { status: 401 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase.from('user_ai_credentials') as any).delete().eq('user_id', user.id);

  return NextResponse.json({ data: { success: true } });
}
