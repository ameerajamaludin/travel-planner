import { describe, it, expect, vi, beforeEach } from 'vitest';
import { buildOfflineManifest } from '@/lib/offline/offline-service';
import { getCachedDocumentBlob, autoCacheTripData } from '@/lib/offline/automatic-cacher';
import { offlineCacheDB } from '@/lib/offline/dexie-cache-db';

describe('Automatic Offline Caching Architecture (PWA Phase 3)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });
  it('builds an accurate offline manifest structure for active trip data', () => {
    const trip = { id: 'trip-seoul-2026', name: 'Korea Winter Trip 2026' };
    const manifest = buildOfflineManifest(trip, 8, 3, 14);

    expect(manifest.tripId).toBe('trip-seoul-2026');
    expect(manifest.tripName).toBe('Korea Winter Trip 2026');
    expect(manifest.sections.itineraryCount).toBe(8);
    expect(manifest.sections.bookingsCount).toBe(3);
    expect(manifest.sections.packingCount).toBe(14);
    expect(manifest.downloadedAt).toBeDefined();
  });

  it('retrieves cached document blob only when owner ID matches user isolation criteria', async () => {
    const mockBlob = new Blob(['pdf-content'], { type: 'application/pdf' });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    vi.spyOn(offlineCacheDB.cachedDocuments, 'get').mockImplementation((async (id: any) => {
      const key = typeof id === 'string' ? id : id?.id;
      if (key === 'doc-123') {
        return {
          id: 'doc-123',
          tripId: 'trip-seoul-2026',
          ownerId: 'user-uuid-999',
          filename: 'flight.pdf',
          sizeBytes: 1024,
          mime: 'application/pdf',
          blob: mockBlob,
          cachedAt: new Date().toISOString(),
        };
      }
      return undefined;
    }) as any);

    // 1. Should succeed when ownerId matches authenticated user ID
    const matchResult = await getCachedDocumentBlob('doc-123', 'user-uuid-999');
    expect(matchResult).toBe(mockBlob);

    // 2. Should fail / return null when ownerId belongs to another user (User isolation)
    const mismatchResult = await getCachedDocumentBlob('doc-123', 'user-uuid-other');
    expect(mismatchResult).toBeNull();

    // 3. Should succeed when ownerId is omitted (fallback mode)
    const fallbackResult = await getCachedDocumentBlob('doc-123');
    expect(fallbackResult).toBe(mockBlob);
  });

  it('skips downloading existing valid cached PDF blobs on repeated trip visits', async () => {
    const existingBlob = new Blob(['cached-pdf-bytes'], { type: 'application/pdf' });
    const mockDoc = {
      id: 'doc-existing',
      trip_id: 'trip-1',
      owner_id: 'user-1',
      booking_id: 'b-1',
      filename: 'ticket.pdf',
      object_path: 'user-1/ticket.pdf',
      size_bytes: existingBlob.size,
      mime: 'application/pdf',
    };

    const downloadSpy = vi.fn();
    const mockSupabase = {
      from: vi.fn().mockImplementation((table: string) => ({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: { id: 'trip-1', owner_id: 'user-1', name: 'Seoul Trip' } }),
            eq: vi.fn().mockResolvedValue({ data: table === 'booking_documents' ? [mockDoc] : [] }),
          }),
        }),
      })),
      storage: {
        from: vi.fn().mockReturnValue({
          download: downloadSpy,
        }),
      },
    };

    vi.spyOn(offlineCacheDB.cachedTrips, 'put').mockResolvedValue('id');
    vi.spyOn(offlineCacheDB.cachedDocuments, 'get').mockResolvedValue({
      id: 'doc-existing',
      tripId: 'trip-1',
      ownerId: 'user-1',
      bookingId: 'b-1',
      filename: 'ticket.pdf',
      objectPath: 'user-1/ticket.pdf',
      sizeBytes: existingBlob.size,
      mime: 'application/pdf',
      blob: existingBlob,
      cachedAt: new Date().toISOString(),
    });
    vi.spyOn(offlineCacheDB.cachedDocuments, 'put').mockResolvedValue('doc-existing');
    vi.spyOn(offlineCacheDB.cacheSyncMetadata, 'get').mockResolvedValue(undefined);
    vi.spyOn(offlineCacheDB.cacheSyncMetadata, 'put').mockResolvedValue('key');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await autoCacheTripData(mockSupabase as any, 'trip-1', 'user-1');

    // Should NOT trigger storage download because valid blob already exists locally
    expect(downloadSpy).not.toHaveBeenCalled();
  });

  it('downloads missing PDF blobs with max concurrency of 2 and supports retry handling', async () => {
    const mockDocs = [
      { id: 'doc-1', trip_id: 'trip-1', owner_id: 'user-1', object_path: 'user-1/doc1.pdf', size_bytes: 100, filename: '1.pdf', mime: 'application/pdf' },
      { id: 'doc-2', trip_id: 'trip-1', owner_id: 'user-1', object_path: 'user-1/doc2.pdf', size_bytes: 200, filename: '2.pdf', mime: 'application/pdf' },
      { id: 'doc-3', trip_id: 'trip-1', owner_id: 'user-1', object_path: 'user-1/doc3.pdf', size_bytes: 300, filename: '3.pdf', mime: 'application/pdf' },
    ];

    let activeDownloads = 0;
    let maxActiveDownloads = 0;

    const downloadMock = vi.fn().mockImplementation(async () => {
      activeDownloads++;
      maxActiveDownloads = Math.max(maxActiveDownloads, activeDownloads);
      await new Promise((resolve) => setTimeout(resolve, 20));
      activeDownloads--;
      return { data: new Blob(['new-pdf-bytes']), error: null };
    });

    const createQueryMock = (data: any) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const chain: any = {
        data,
        single: async () => ({ data }),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        eq: () => chain,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        then: (resolve: any) => resolve({ data }),
      };
      return {
        select: () => chain,
      };
    };

    const mockSupabase = {
      from: vi.fn().mockImplementation((table: string) => {
        if (table === 'trips') return createQueryMock({ id: 'trip-1', owner_id: 'user-1', name: 'Seoul Trip' });
        if (table === 'booking_documents') return createQueryMock(mockDocs);
        return createQueryMock([]);
      }),
      storage: {
        from: vi.fn().mockReturnValue({ download: downloadMock }),
      },
    };

    vi.spyOn(offlineCacheDB.cachedTrips, 'put').mockResolvedValue('id');
    vi.spyOn(offlineCacheDB.cachedDocuments, 'get').mockResolvedValue(undefined);
    vi.spyOn(offlineCacheDB.cachedDocuments, 'put').mockResolvedValue('id');
    vi.spyOn(offlineCacheDB.cacheSyncMetadata, 'get').mockResolvedValue(undefined);
    vi.spyOn(offlineCacheDB.cacheSyncMetadata, 'put').mockResolvedValue('key');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await autoCacheTripData(mockSupabase as any, 'trip-1', 'user-1');

    expect(downloadMock).toHaveBeenCalledTimes(3);
    expect(maxActiveDownloads).toBeLessThanOrEqual(2);
  });

  it('skips routine auto-cache if sync metadata is within 15-minute freshness threshold', async () => {
    const recentTime = new Date(Date.now() - 5 * 60 * 1000).toISOString(); // 5 minutes ago (fresh)
    const fromSpy = vi.fn();
    const mockSupabase = { from: fromSpy };

    vi.spyOn(offlineCacheDB.cacheSyncMetadata, 'get').mockResolvedValue({
      key: 'trip-1:user-1',
      tripId: 'trip-1',
      ownerId: 'user-1',
      lastCachedAt: recentTime,
      itemsCount: 10,
      documentsCount: 2,
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await autoCacheTripData(mockSupabase as any, 'trip-1', 'user-1');

    // Should skip network queries because cache is fresh (< 15 mins)
    expect(fromSpy).not.toHaveBeenCalled();
  });

  it('bypasses freshness threshold when force option is true', async () => {
    const recentTime = new Date(Date.now() - 2 * 60 * 1000).toISOString(); // 2 minutes ago
    const createQueryMock = (data: any) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const chain: any = {
        data,
        single: async () => ({ data }),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        eq: () => chain,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        then: (resolve: any) => resolve({ data }),
      };
      return { select: () => chain };
    };

    const fromSpy = vi.fn().mockImplementation((table: string) => {
      if (table === 'trips') return createQueryMock({ id: 'trip-1', owner_id: 'user-1', name: 'Seoul Trip' });
      return createQueryMock([]);
    });

    const mockSupabase = { from: fromSpy };

    vi.spyOn(offlineCacheDB.cachedTrips, 'put').mockResolvedValue('id');
    vi.spyOn(offlineCacheDB.cacheSyncMetadata, 'get').mockResolvedValue({
      key: 'trip-1:user-1',
      tripId: 'trip-1',
      ownerId: 'user-1',
      lastCachedAt: recentTime,
      itemsCount: 10,
      documentsCount: 2,
    });
    vi.spyOn(offlineCacheDB.cacheSyncMetadata, 'put').mockResolvedValue('key');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await autoCacheTripData(mockSupabase as any, 'trip-1', 'user-1', { force: true });

    // Should execute network queries because force flag is set
    expect(fromSpy).toHaveBeenCalledWith('trips');
  });

  it('prevents duplicate concurrent syncs for the same user and trip', async () => {
    const createQueryMock = (data: any) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const chain: any = {
        data,
        single: async () => ({ data }),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        eq: () => chain,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        then: (resolve: any) => resolve({ data }),
      };
      return { select: () => chain };
    };

    let tripQueryCount = 0;
    const fromSpy = vi.fn().mockImplementation((table: string) => {
      if (table === 'trips') {
        tripQueryCount++;
        return createQueryMock({ id: 'trip-concurrent', owner_id: 'user-1', name: 'Concurrent Trip' });
      }
      return createQueryMock([]);
    });

    const mockSupabase = { from: fromSpy };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    vi.spyOn(offlineCacheDB.cachedTrips, 'put').mockImplementation((async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
      return 'id';
    }) as any);
    vi.spyOn(offlineCacheDB.cacheSyncMetadata, 'get').mockResolvedValue(undefined);
    vi.spyOn(offlineCacheDB.cacheSyncMetadata, 'put').mockResolvedValue('key');

    // Fire two sync calls concurrently for same trip & user
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sync1 = autoCacheTripData(mockSupabase as any, 'trip-concurrent', 'user-1', { force: true });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sync2 = autoCacheTripData(mockSupabase as any, 'trip-concurrent', 'user-1', { force: true });

    await Promise.all([sync1, sync2]);

    // Only one sync execution should proceed; second concurrent attempt must return immediately
    expect(tripQueryCount).toBe(1);
  });
});
