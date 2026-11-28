import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createDocumentRecord } from '@/features/bookings/bookings-service';
import { MAX_FILE_SIZE_BYTES, MAX_TRIP_STORAGE_BYTES, ALLOWED_DOCUMENT_MIMES } from '@/lib/constants/storage';

interface Context {
  params: Promise<{ tripId: string }>;
}

export async function POST(request: Request, { params }: Context) {
  const { tripId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { filename, sizeBytes, mime, bookingId, contentHash } = body;

    // Enforce 5 MB limit per file on server
    if (sizeBytes > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'File exceeds 5 MB limit.' } }, { status: 413 });
    }

    if (!ALLOWED_DOCUMENT_MIMES.includes(mime?.toLowerCase())) {
      return NextResponse.json({ error: { code: 'UNSUPPORTED_MEDIA', message: 'Invalid format. Allowed: PDF, PNG, JPG, JPEG.' } }, { status: 415 });
    }

    // Enforce cumulative 20 MB limit per trip on server
    const { data: existingDocs } = await supabase
      .from('booking_documents')
      .select('size_bytes')
      .eq('trip_id', tripId)
      .eq('owner_id', user.id);

    const currentTotalBytes = (existingDocs || []).reduce((acc, d) => acc + (d.size_bytes || 0), 0);

    if (currentTotalBytes + sizeBytes > MAX_TRIP_STORAGE_BYTES) {
      return NextResponse.json(
        { error: { code: 'PAYLOAD_TOO_LARGE', message: 'Trip 20 MB storage limit exceeded.' } },
        { status: 413 }
      );
    }

    // Server-side SHA-256 duplicate content detection
    if (contentHash) {
      const { data: existingDoc } = await supabase
        .from('booking_documents')
        .select('id')
        .eq('trip_id', tripId)
        .eq('owner_id', user.id)
        .eq('content_hash', contentHash)
        .maybeSingle();

      if (existingDoc) {
        return NextResponse.json(
          { error: { code: 'CONFLICT', message: 'This file has already been added.' } },
          { status: 409 }
        );
      }
    }

    const fileId = crypto.randomUUID();
    const objectPath = `${user.id}/${tripId}/${fileId}-${filename}`;

    const doc = await createDocumentRecord(supabase, tripId, user.id, {
      bookingId,
      objectPath,
      filename,
      sizeBytes,
      mime,
    });

    return NextResponse.json({ data: { documentId: doc.id, objectPath } }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Error initializing document upload';
    return NextResponse.json({ error: { code: 'BAD_REQUEST', message: msg } }, { status: 400 });
  }
}
