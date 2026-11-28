import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { decryptApiKey } from '@/lib/ai/crypto-service';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    let keyToTest = body.apiKey;
    const model = body.model || 'gemini-3.6-flash';

    if (!keyToTest) {
      // If no key provided, retrieve user stored key
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: cred } = await (supabase.from('user_ai_credentials') as any)
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (!cred) {
        return NextResponse.json({
          data: {
            valid: false,
            message: 'No API key stored or provided.',
          },
        });
      }

      keyToTest = decryptApiKey(cred.ciphertext, cred.nonce, cred.tag);
    }

    // Perform capability check against Google Gemini API endpoint
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${keyToTest}`);

    if (!response.ok) {
      return NextResponse.json({
        data: {
          valid: false,
          model,
          message: 'Invalid API key or permission denied by Google Gen AI service.',
        },
      });
    }

    return NextResponse.json({
      data: {
        valid: true,
        model,
        message: 'Gemini API key validated successfully!',
        capabilities: {
          chat: true,
          structuredOutput: true,
          grounding: true,
        },
      },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Capability check failed';
    return NextResponse.json({ error: { code: 'BAD_REQUEST', message: msg } }, { status: 400 });
  }
}
