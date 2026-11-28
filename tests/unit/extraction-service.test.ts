import { describe, it, expect } from 'vitest';
import { extractDocumentDraft } from '@/features/bookings/extraction-service';

describe('PDF Extraction Review & Null Unknowns (BOOK-02)', () => {
  it('creates extraction draft with unknown fields set to null without inferring payment', async () => {
    const mockSupabase = {
      from: (table: string) => {
        if (table === 'booking_extractions') {
          return {
            insert: (payload: any) => ({
              select: () => ({
                single: async () => ({
                  data: { id: 'ext-1', ...payload },
                  error: null,
                }),
              }),
            }),
          };
        }
        return {};
      },
    };

    const draft = await extractDocumentDraft(mockSupabase as any, 'trip-1', 'user-1', 'doc-1');
    expect(draft.status).toBe('draft');
    expect(draft.extracted.price).toBeNull(); // Unknown price remains null
    expect(draft.extracted.pageExcerpt).toContain('Reservation confirmation');
  });
});
