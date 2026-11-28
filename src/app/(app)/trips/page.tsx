'use client';

import React from 'react';
import Image from 'next/image';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Plus } from 'lucide-react';
import type { TripDTO } from '@/types/trip';
import { OfflineReadOnlyBanner } from '@/components/ui/OfflineReadOnlyBanner';
import { useOnlineStatus } from '@/lib/offline/use-online-status';
import { TripCard } from '@/components/trips/TripCard';

export default function TripsDashboardPage() {
  const isOnline = useOnlineStatus();
  const [trips, setTrips] = React.useState<TripDTO[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(false);
  const [showModal, setShowModal] = React.useState(false);
  const [creating, setCreating] = React.useState(false);
  const [createError, setCreateError] = React.useState<string | null>(null);
  const [name, setName] = React.useState('Korea Winter Trip 2026');
  const [startDate, setStartDate] = React.useState('2026-12-18');
  const [endDate, setEndDate] = React.useState('2026-12-27');

  const fetchTrips = React.useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(false);
      const res = await fetch('/api/v1/trips');
      if (!res.ok) {
        throw new Error('Failed to load trips');
      }
      const json = await res.json();
      setTrips(json.data || []);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOnline) return;
    setCreateError(null);

    if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
      setCreateError('End date cannot be earlier than start date');
      return;
    }

    try {
      setCreating(true);
      const res = await fetch('/api/v1/trips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          start_date: startDate || null,
          end_date: endDate || null,
          base_currency: 'MYR',
          additional_funds_minor: 500000,
        }),
      });

      if (res.ok) {
        setShowModal(false);
        await fetchTrips();
      } else {
        const errJson = await res.json().catch(() => ({}));
        setCreateError(errJson?.error?.message || 'Failed to create trip');
      }
    } catch (err: unknown) {
      setCreateError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="min-w-0 space-y-4 overflow-x-clip min-[712px]:space-y-6">
      <OfflineReadOnlyBanner />

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner label="Loading your trips..." />
        </div>
      ) : loadError ? (
        <Card variant="glass" className="w-full text-center shadow-sm">
          <p className="text-sm font-semibold text-ink">We couldn&apos;t load your trips.</p>
          <p className="mt-1 text-xs text-ink/70">Please check your connection and try again.</p>
        </Card>
      ) : trips.length === 0 ? (
        <>
          <div className="space-y-1">
            <h1 className="text-[18px] font-semibold text-ink">My Trips</h1>
          </div>
          <EmptyState
            illustration="/illustrations/states/empty-trips.png"
            illustrationAlt=""
            title="Your adventure starts here"
            description="Create your first trip and start planning your adventure."
            action={(
              <Button size="sm" leadingIcon={<Plus size={16} />} onClick={() => setShowModal(true)} disabled={!isOnline}>
                Create your first trip
              </Button>
            )}
            className="w-full"
          />
        </>
      ) : (
        <>
          <Card variant="frosted" className="overflow-hidden p-4 min-[712px]:h-[120px] min-[1024px]:h-32">
            <div className="flex h-full min-w-0 items-center justify-between gap-3">
              <div className="min-w-0 space-y-1.5">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-primary">Little adventures await</p>
              <h1 className="text-[24px] font-semibold leading-tight text-ink md:font-bold">Hello, traveller!</h1>
              <p className="text-sm font-normal leading-relaxed text-ink/70">Let&apos;s plan your next adventure.</p>
              </div>
              <Image
                src="/mascots/dubu/dubu-welcome.png"
                alt="Dubu welcoming you to plan a trip"
                width={1024}
                height={1024}
                priority
                className="h-24 w-24 shrink-0 object-contain min-[712px]:h-28 min-[712px]:w-28 min-[1024px]:h-30 min-[1024px]:w-30"
              />
            </div>
          </Card>

          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <h2 className="text-[18px] font-semibold text-ink">My Travel Journey</h2>
              <p className="text-xs font-normal text-ink/70">{trips.length} {trips.length === 1 ? 'trip' : 'trips'} planned</p>
            </div>
            <Button
              size="sm"
              leadingIcon={<Plus size={16} />}
              onClick={() => setShowModal(true)}
              disabled={!isOnline}
              className="flex-shrink-0"
            >
              New trip
            </Button>
          </div>
          <div className="grid w-full min-w-0 grid-cols-2 gap-3 min-[712px]:gap-4">
            {trips.map((trip, index) => (
              <TripCard
                key={trip.id}
                trip={trip}
                className={trips.length % 2 === 1 && index === trips.length - 1 ? 'col-span-2' : undefined}
              />
            ))}
          </div>
        </>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div role="dialog" aria-modal="true" aria-labelledby="create-trip-title" className="w-full max-w-sm max-h-[90vh] overflow-y-auto bg-surface rounded-2xl p-5 sm:p-6 border border-lilac shadow-2xl space-y-4">
            <div className="flex items-center space-x-2 pb-2 border-b border-lilac/40">
              <Image src="/mascots/dubu/dubu-with-luggage.png" alt="Dubu Luggage" width={32} height={32} className="w-8 h-8 object-contain" />
              <h2 id="create-trip-title" className="text-base font-extrabold text-ink">Create New Trip</h2>
            </div>

            {createError && (
              <div className="p-2.5 rounded-xl bg-crimson/10 border border-crimson/30 text-xs font-semibold text-crimson text-center">
                {createError}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-3.5">
              <Input label="Trip Name" value={name} onChange={(e) => setName(e.target.value)} required />
              <div className="grid grid-cols-2 gap-2.5">
                <Input label="Start Date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                <Input label="End Date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
              <div className="flex space-x-2 pt-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setShowModal(false)} className="flex-1">Cancel</Button>
                <Button type="submit" size="sm" isLoading={creating} disabled={!isOnline} className="flex-1">Create Trip</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


