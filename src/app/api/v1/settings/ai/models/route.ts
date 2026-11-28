import { NextResponse } from 'next/server';

export async function GET() {
  const models = [
    { id: 'gemini-3.6-flash', name: 'Gemini 3.6 Flash (Recommended)', preferred: true },
    { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', preferred: false },
    { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', preferred: false },
  ];

  return NextResponse.json({ data: models });
}
