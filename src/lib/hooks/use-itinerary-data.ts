'use client';

import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { offlineCacheDB } from '@/lib/offline/dexie-cache-db';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ItineraryDayRecord {
  id: string;
  trip_id: string;
  owner_id: string;
  local_date: string;
  title?: string | null;
  notes?: string | null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ItineraryActivityRecord {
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
}

export interface TripMetadata {
  id: string;
  name: string;
  startDate: string | null;
  endDate: string | null;
  baseCurrency: string;
}

export function useItineraryData(tripId: string) {
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [trip, setTrip] = React.useState<TripMetadata | null>(null);
  const [days, setDays] = React.useState<ItineraryDayRecord[]>([]);
  const [activities, setActivities] = React.useState<ItineraryActivityRecord[]>([]);

  // Local Dexie.js cache reactive queries for offline capability
  const cachedTrip = useLiveQuery(
    async () => {
      if (!tripId || typeof window === 'undefined') return null;
      return await offlineCacheDB.cachedTrips.get(tripId);
    },
    [tripId]
  );

  const cachedDays = useLiveQuery(
    async () => {
      if (!tripId || typeof window === 'undefined') return [];
      return await offlineCacheDB.cachedItineraryDays.where('trip_id').equals(tripId).toArray();
    },
    [tripId]
  );

  const cachedActivities = useLiveQuery(
    async () => {
      if (!tripId || typeof window === 'undefined') return [];
      return await offlineCacheDB.cachedItineraryActivities.where('trip_id').equals(tripId).toArray();
    },
    [tripId]
  );

  const fetchItinerary = React.useCallback(async () => {
    if (!tripId) {
      setLoading(false);
      setError('Trip ID is missing or invalid');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Fetch Trip Details for start_date & end_date
      const tripRes = await fetch(`/api/v1/trips/${tripId}`);
      if (tripRes.ok) {
        const tripJson = await tripRes.json();
        if (tripJson.data) setTrip(tripJson.data);
      }

      // Fetch Itinerary Days & Activities
      const res = await fetch(`/api/v1/trips/${tripId}/itinerary/activities`);

      if (res.ok) {
        const json = await res.json();
        const fetchedDays = json.data?.days || [];
        const fetchedActivities = json.data?.activities || [];

        setDays(fetchedDays);
        setActivities(fetchedActivities);

        // Replace the trip itinerary snapshot atomically so removed activities
        // are not retained in the offline read-only cache after a mutation.
        if (typeof window !== 'undefined') {
          await offlineCacheDB.transaction(
            'rw',
            offlineCacheDB.cachedItineraryDays,
            offlineCacheDB.cachedItineraryActivities,
            async () => {
              await offlineCacheDB.cachedItineraryDays.where('trip_id').equals(tripId).delete();
              await offlineCacheDB.cachedItineraryActivities.where('trip_id').equals(tripId).delete();
              await offlineCacheDB.cachedItineraryDays.bulkPut(fetchedDays);
              await offlineCacheDB.cachedItineraryActivities.bulkPut(fetchedActivities);
            }
          );
        }
      } else {
        const errJson = await res.json().catch(() => null);
        setError(errJson?.error?.message || `Failed to load itinerary (${res.status})`);
      }
    } catch {
      // If network fetch fails, use cached Dexie data if available
      if (cachedTrip) {
        setTrip(cachedTrip);
      }
      if (cachedDays && cachedDays.length) {
        setDays(cachedDays);
      }
      if (cachedActivities && cachedActivities.length) {
        setActivities(cachedActivities);
      }
      setError(cachedDays?.length ? null : 'Network error loading itinerary data');
    } finally {
      setLoading(false);
    }
  }, [tripId, cachedTrip, cachedDays, cachedActivities]);

  React.useEffect(() => {
    fetchItinerary();
  }, [tripId]);

  const removeActivity = React.useCallback(async (activityId: string) => {
    setActivities((current) => current.filter((activity) => activity.id !== activityId));

    if (typeof window !== 'undefined') {
      await offlineCacheDB.cachedItineraryActivities.delete(activityId);
    }
  }, []);

  return {
    loading,
    error,
    trip,
    days,
    activities,
    refetch: fetchItinerary,
    removeActivity,
  };
}

