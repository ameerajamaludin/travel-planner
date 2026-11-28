import type { SupabaseClient } from '@supabase/supabase-js';
import { offlineCacheDB, type CachedBookingDocument } from './dexie-cache-db';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function mapConcurrent<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let index = 0;
  async function worker() {
    while (index < items.length) {
      const i = index++;
      results[i] = await fn(items[i]);
    }
  }
  const workers = Array.from({ length: Math.min(limit, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

export interface AutoCacheOptions {
  force?: boolean;
  freshnessMs?: number;
}

const DEFAULT_FRESHNESS_THRESHOLD_MS = 15 * 60 * 1000; // 15 minutes
const activeSyncs = new Set<string>();

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function autoCacheTripData(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: SupabaseClient<any, any, any>,
  tripId: string,
  ownerId: string,
  options?: AutoCacheOptions
) {
  if (typeof window === 'undefined' || !navigator.onLine) {
    return; // Skip if offline
  }

  const syncKey = `${tripId}:${ownerId}`;

  // 1. Prevent concurrent or duplicate syncs for the same trip and user
  if (activeSyncs.has(syncKey)) {
    return;
  }

  const freshnessThreshold = options?.freshnessMs ?? DEFAULT_FRESHNESS_THRESHOLD_MS;
  const force = options?.force ?? false;

  // 2. Check 15-minute freshness threshold for routine syncs (unless forced)
  if (!force) {
    try {
      const existingSync = await offlineCacheDB.cacheSyncMetadata.get(syncKey);
      if (existingSync?.lastCachedAt) {
        const lastCachedTime = new Date(existingSync.lastCachedAt).getTime();
        const now = Date.now();
        if (now - lastCachedTime < freshnessThreshold) {
          // Cache is still fresh within threshold; skip routine sync
          return;
        }
      }
    } catch {
      // Ignore read error and proceed with sync
    }
  }

  // Acquire concurrency lock
  activeSyncs.add(syncKey);

  try {
    // 1. Fetch Trip details
    const { data: trip } = await supabase.from('trips').select('*').eq('id', tripId).eq('owner_id', ownerId).single();
    if (trip) {
      await offlineCacheDB.cachedTrips.put({
        id: trip.id,
        ownerId: trip.owner_id,
        name: trip.name,
        startDate: trip.start_date,
        endDate: trip.end_date,
        baseCurrency: trip.base_currency,
        additionalFundsMinor: trip.additional_funds_minor,
        krwPerBase: trip.krw_per_base ? Number(trip.krw_per_base) : null,
        updatedAt: trip.updated_at,
      });
    }

    // 2. Fetch Destinations & Segments
    const { data: destinations } = await supabase.from('trip_destinations').select('*').eq('trip_id', tripId).eq('owner_id', ownerId);
    if (destinations?.length) await offlineCacheDB.cachedDestinations.bulkPut(destinations);

    const { data: segments } = await supabase.from('trip_segments').select('*').eq('trip_id', tripId).eq('owner_id', ownerId);
    if (segments?.length) await offlineCacheDB.cachedSegments.bulkPut(segments);

    // 3. Fetch Budget Categories & Items
    const { data: categories } = await supabase.from('budget_categories').select('*').eq('trip_id', tripId).eq('owner_id', ownerId);
    if (categories?.length) await offlineCacheDB.cachedBudgetCategories.bulkPut(categories);

    const { data: items } = await supabase.from('budget_items').select('*').eq('trip_id', tripId).eq('owner_id', ownerId);
    if (items?.length) await offlineCacheDB.cachedBudgetItems.bulkPut(items);

    // 4. Fetch Bookings & Document Metadata
    const { data: bookings } = await supabase.from('bookings').select('*').eq('trip_id', tripId).eq('owner_id', ownerId);
    if (bookings?.length) await offlineCacheDB.cachedBookings.bulkPut(bookings);

    const { data: documents } = await supabase.from('booking_documents').select('*').eq('trip_id', tripId).eq('owner_id', ownerId);
    let docBlobCount = 0;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const downloadQueue: any[] = [];

    if (documents) {
      for (const doc of documents) {
        let pdfBlob: Blob | undefined = undefined;
        let isExistingValid = false;
        let existingCachedDoc: CachedBookingDocument | undefined = undefined;

        try {
          existingCachedDoc = await offlineCacheDB.cachedDocuments.get(doc.id);
          if (
            existingCachedDoc?.blob &&
            existingCachedDoc.blob.size > 0 &&
            existingCachedDoc.objectPath === doc.object_path &&
            existingCachedDoc.sizeBytes === doc.size_bytes
          ) {
            pdfBlob = existingCachedDoc.blob;
            docBlobCount++;
            isExistingValid = true;
          }
        } catch {
          // Fallback to queueing download
        }

        const docRecord: CachedBookingDocument = {
          id: doc.id,
          tripId: doc.trip_id,
          ownerId: doc.owner_id,
          bookingId: doc.booking_id,
          filename: doc.filename,
          objectPath: doc.object_path,
          sizeBytes: doc.size_bytes,
          mime: doc.mime,
          blob: pdfBlob,
          cachedAt: new Date().toISOString(),
          contentHash: doc.content_hash || existingCachedDoc?.contentHash || undefined,
        };

        await offlineCacheDB.cachedDocuments.put(docRecord);

        if (!isExistingValid && doc.object_path) {
          downloadQueue.push(doc);
        }
      }

      // Download missing or changed PDF documents asynchronously with max concurrency of 2
      if (downloadQueue.length > 0) {
        await mapConcurrent(downloadQueue, 2, async (doc) => {
          let fileBlob: Blob | undefined = undefined;
          let attempts = 0;

          while (attempts < 2 && !fileBlob) {
            attempts++;
            try {
              const { data, error } = await supabase.storage
                .from('booking-documents')
                .download(doc.object_path);
              if (data && !error && data.size > 0) {
                fileBlob = data;
              }
            } catch {
              // Retry attempt
            }
          }

          if (fileBlob) {
            docBlobCount++;
            const existing = await offlineCacheDB.cachedDocuments.get(doc.id);
            if (existing) {
              await offlineCacheDB.cachedDocuments.put({
                ...existing,
                blob: fileBlob,
                cachedAt: new Date().toISOString(),
              });
            }
          }
        });
      }
    }

    // 5. Fetch Itinerary Days & Activities
    const { data: days } = await supabase.from('itinerary_days').select('*').eq('trip_id', tripId).eq('owner_id', ownerId);
    if (days?.length) await offlineCacheDB.cachedItineraryDays.bulkPut(days);

    const { data: activities } = await supabase.from('itinerary_activities').select('*').eq('trip_id', tripId).eq('owner_id', ownerId);
    if (activities?.length) await offlineCacheDB.cachedItineraryActivities.bulkPut(activities);

    // 6. Fetch Packing Checklist
    const { data: packCats } = await supabase.from('packing_categories').select('*').eq('trip_id', tripId).eq('owner_id', ownerId);
    if (packCats?.length) await offlineCacheDB.cachedPackingCategories.bulkPut(packCats);

    const { data: packItems } = await supabase.from('packing_items').select('*').eq('trip_id', tripId).eq('owner_id', ownerId);
    if (packItems?.length) await offlineCacheDB.cachedPackingItems.bulkPut(packItems);

    // 7. Update Sync Metadata
    const totalRecordsCount = (destinations?.length || 0) + (items?.length || 0) + (bookings?.length || 0) + (activities?.length || 0) + (packItems?.length || 0);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const totalRequiredDocs = documents ? documents.filter((d: any) => Boolean(d.object_path)).length : 0;
    const isSyncComplete = totalRequiredDocs === 0 || docBlobCount >= totalRequiredDocs;

    const existingSync = await offlineCacheDB.cacheSyncMetadata.get(`${tripId}:${ownerId}`);

    await offlineCacheDB.cacheSyncMetadata.put({
      key: `${tripId}:${ownerId}`,
      tripId,
      ownerId,
      lastCachedAt: isSyncComplete ? new Date().toISOString() : (existingSync?.lastCachedAt || new Date().toISOString()),
      itemsCount: totalRecordsCount,
      documentsCount: docBlobCount,
    });
  } catch {
    // Graceful silent fallback
  } finally {
    // Always release the sync lock so future syncs or retries can proceed
    activeSyncs.delete(syncKey);
  }
}

export async function getCachedDocumentBlob(documentId: string, ownerId?: string): Promise<Blob | null> {
  try {
    const doc = await offlineCacheDB.cachedDocuments.get(documentId);
    if (doc && (!ownerId || doc.ownerId === ownerId) && doc.blob) {
      return doc.blob;
    }
  } catch {
    // Ignore
  }
  return null;
}

export async function purgeUserOfflineCache(ownerId?: string) {
  try {
    activeSyncs.clear();
    if (ownerId) {
      await offlineCacheDB.transaction('rw', offlineCacheDB.tables, async () => {
        for (const table of offlineCacheDB.tables) {
          if (table.name === 'cachedTrips') {
            await table.where('ownerId').equals(ownerId).delete();
          } else if (table.name !== 'cacheSyncMetadata') {
            await table.where('owner_id').equals(ownerId).delete();
          }
        }
        await offlineCacheDB.cacheSyncMetadata.where('ownerId').equals(ownerId).delete();
      });
    } else {
      await offlineCacheDB.delete();
      await offlineCacheDB.open();
    }
  } catch {
    // Fallback: clear all tables if database deletion is locked
    try {
      await offlineCacheDB.transaction('rw', offlineCacheDB.tables, async () => {
        for (const table of offlineCacheDB.tables) {
          await table.clear();
        }
      });
    } catch {
      // Ignore
    }
  }
}
