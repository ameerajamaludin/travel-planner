import Dexie, { type Table } from 'dexie';

export interface CachedTrip {
  id: string;
  ownerId: string;
  name: string;
  startDate: string | null;
  endDate: string | null;
  baseCurrency: string;
  additionalFundsMinor: number;
  krwPerBase: number | null;
  updatedAt: string;
}

export interface CachedBookingDocument {
  id: string;
  tripId: string;
  ownerId: string;
  bookingId: string | null;
  filename: string;
  objectPath: string;
  sizeBytes: number;
  mime: string;
  blob?: Blob;
  cachedAt: string;
  contentHash?: string;
}

export interface CachedSyncMetadata {
  key: string; // tripId:ownerId
  tripId: string;
  ownerId: string;
  lastCachedAt: string;
  itemsCount: number;
  documentsCount: number;
}

export interface CachedItineraryActivity {
  id: string;
  trip_id: string;
  owner_id: string;
  day_id: string;
  title: string;
  name_ko?: string | null;
  start_local?: string | null;
  end_local?: string | null;
  timezone?: string | null;
  category: string;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  transport_notes?: string | null;
  booking_id?: string | null;
  budget_item_id?: string | null;
  notes?: string | null;
  sort_order: number;
  dietary_status?: string | null;
  cost_minor?: number | null;
  currency?: 'MYR' | 'KRW' | null;
  booking_link?: string | null;
  created_at?: string;
  updated_at?: string;
}

export class XmasTripOfflineCacheDB extends Dexie {
  cachedTrips!: Table<CachedTrip, string>;
  cachedDestinations!: Table<any, string>;
  cachedSegments!: Table<any, string>;
  cachedBudgetCategories!: Table<any, string>;
  cachedBudgetItems!: Table<any, string>;
  cachedBookings!: Table<any, string>;
  cachedDocuments!: Table<CachedBookingDocument, string>;
  cachedItineraryDays!: Table<any, string>;
  cachedItineraryActivities!: Table<CachedItineraryActivity, string>;
  cachedPackingCategories!: Table<any, string>;
  cachedPackingItems!: Table<any, string>;
  cachedResearchCollections!: Table<any, string>;
  cachedResearchItems!: Table<any, string>;
  cachedChatMessages!: Table<any, string>;
  cacheSyncMetadata!: Table<CachedSyncMetadata, string>;

  constructor() {
    super('XmasTripOfflineCacheDB');
    this.version(1).stores({
      cachedTrips: 'id, ownerId, updatedAt',
      cachedDestinations: 'id, tripId, ownerId',
      cachedSegments: 'id, tripId, ownerId',
      cachedBudgetCategories: 'id, tripId, ownerId',
      cachedBudgetItems: 'id, tripId, categoryId, ownerId',
      cachedBookings: 'id, tripId, ownerId',
      cachedDocuments: 'id, tripId, bookingId, ownerId',
      cachedItineraryDays: 'id, [tripId+local_date], tripId, ownerId',
      cachedItineraryActivities: 'id, dayId, tripId, ownerId',
      cachedPackingCategories: 'id, tripId, ownerId',
      cachedPackingItems: 'id, categoryId, tripId, ownerId',
      cachedResearchCollections: 'id, tripId, ownerId',
      cachedResearchItems: 'id, collectionId, tripId, ownerId',
      cachedChatMessages: 'id, chatId, tripId, ownerId',
      cacheSyncMetadata: 'key, tripId, ownerId',
    });

    // Itinerary records are cached directly from Supabase and use snake_case
    // fields. Keep v1 intact for existing installs, then add matching indexes
    // without clearing cached trips, documents, or pending sync data.
    this.version(2).stores({
      cachedTrips: 'id, ownerId, updatedAt',
      cachedDestinations: 'id, tripId, ownerId',
      cachedSegments: 'id, tripId, ownerId',
      cachedBudgetCategories: 'id, tripId, ownerId',
      cachedBudgetItems: 'id, tripId, categoryId, ownerId',
      cachedBookings: 'id, tripId, ownerId',
      cachedDocuments: 'id, tripId, bookingId, ownerId',
      cachedItineraryDays: 'id, [tripId+local_date], tripId, ownerId, trip_id, owner_id',
      cachedItineraryActivities: 'id, dayId, tripId, ownerId, trip_id, owner_id, day_id',
      cachedPackingCategories: 'id, tripId, ownerId',
      cachedPackingItems: 'id, categoryId, tripId, ownerId',
      cachedResearchCollections: 'id, tripId, ownerId',
      cachedResearchItems: 'id, collectionId, tripId, ownerId',
      cachedChatMessages: 'id, chatId, tripId, ownerId',
      cacheSyncMetadata: 'key, tripId, ownerId',
    });
  }
}

export const offlineCacheDB = new XmasTripOfflineCacheDB();
