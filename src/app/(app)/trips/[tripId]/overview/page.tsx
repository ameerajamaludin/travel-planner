'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { Card } from '@/components/ui/Card';
import { AskDubuButton } from '@/components/ui/AskDubuButton';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { createClient } from '@/lib/supabase/client';
import { autoCacheTripData } from '@/lib/offline/automatic-cacher';
import { TripModuleHeader } from '@/components/layout/TripModuleHeader';
import { TripModulePage } from '@/components/layout/TripModuleLayout';
import { formatTripDates, formatMyr } from '@/components/trips/TripCard';
import { OverviewNavigationCard } from '@/components/trips/OverviewNavigationCard';
import type { TripDTO } from '@/types/trip';

import { useLiveQuery } from 'dexie-react-hooks';
import { offlineCacheDB } from '@/lib/offline/dexie-cache-db';

export default function TripOverviewPage() {
  const params = useParams();
  const tripId = (params?.tripId as string) || '';

  const cachedTrip = useLiveQuery(() => {
    if (!tripId || typeof window === 'undefined') return undefined;
    return offlineCacheDB.cachedTrips.get(tripId);
  }, [tripId]);

  const [trip, setTrip] = React.useState<TripDTO | null>(null);
  const [loading, setLoading] = React.useState(!cachedTrip);

  React.useEffect(() => {
    if (cachedTrip) {
      setTrip({
        id: cachedTrip.id,
        ownerId: cachedTrip.ownerId,
        name: cachedTrip.name,
        startDate: cachedTrip.startDate,
        endDate: cachedTrip.endDate,
        baseCurrency: cachedTrip.baseCurrency,
        krwPerBase: cachedTrip.krwPerBase,
        rateUpdatedAt: cachedTrip.updatedAt,
        additionalFundsMinor: cachedTrip.additionalFundsMinor,
        status: 'active',
        revision: 1,
        preferenceOverrides: {},
        createdAt: cachedTrip.updatedAt,
        updatedAt: cachedTrip.updatedAt,
      });
      setLoading(false);
    }
  }, [cachedTrip]);

  React.useEffect(() => {
    async function loadTripData() {
      if (!tripId) return;
      try {
        if (!cachedTrip) setLoading(true);
        const res = await fetch(`/api/v1/trips/${tripId}`);
        if (res.ok) {
          const json = await res.json();
          if (json.data) {
            setTrip(json.data);
          }
        }
      } catch {
        // Fallback gracefully
      } finally {
        setLoading(false);
      }
    }

    loadTripData();

    async function triggerAutoCache() {
      if (tripId && typeof window !== 'undefined' && navigator.onLine) {
        try {
          const supabase = createClient();
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            autoCacheTripData(supabase, tripId, user.id);
          }
        } catch {
          // Ignore
        }
      }
    }

    // Defer non-critical offline caching work until after initial page rendering
    if (typeof window !== 'undefined' && navigator.onLine) {
      if ('requestIdleCallback' in window) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const handle = (window as any).requestIdleCallback(() => triggerAutoCache(), { timeout: 3000 });
        return () => {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          if ('cancelIdleCallback' in window) (window as any).cancelIdleCallback(handle);
        };
      } else {
        const timer = setTimeout(() => triggerAutoCache(), 1000);
        return () => clearTimeout(timer);
      }
    }
  }, [tripId]);

  if (loading) {
    return (
      <div className="py-12 flex justify-center items-center">
        <LoadingSpinner label="Loading trip overview..." />
      </div>
    );
  }

  const tripName = trip?.name || 'Korea Winter Trip';
  const dateRange = formatTripDates(trip?.startDate ?? null, trip?.endDate ?? null);
  const formattedBudget = trip
    ? `Target: ${formatMyr(trip.additionalFundsMinor)}`
    : 'Target: RM 5,000.00';

  const overviewCards = [
    {
      href: `/trips/${tripId}/itinerary`,
      title: 'Itinerary',
      subtitle: 'Schedule & Map',
      meta: dateRange,
      icon: '/illustrations/features/feature-itinerary.svg',
    },
    {
      href: `/trips/${tripId}/budget`,
      title: 'Budget',
      subtitle: 'Funds & Rates',
      meta: formattedBudget,
      icon: '/illustrations/features/feature-budget.svg',
    },
    {
      href: `/trips/${tripId}/offline`,
      title: 'Offline Travel',
      subtitle: 'Documents & Plans',
      meta: 'Ready anytime',
      icon: '/illustrations/features/feature-offline.svg',
    },
    {
      href: `/trips/${tripId}/chat`,
      title: 'Ask Dubu',
      subtitle: 'AI Co-pilot',
      meta: 'Offline & BYOK ready',
      icon: '/illustrations/features/feature-ai.svg',
    },
  ];

  return (
    <TripModulePage>
      <TripModuleHeader
        title="Trip Overview"
        subtitle="Your trip at a glance"
        icon="/illustrations/features/feature-packing.svg"
        backHref="/trips"
        backLabel="Back to all trips"
        mobileVariant="cardless"
      />

      {/* Scenic Winter Hero Card */}
      <Card variant="glass" className="relative min-h-[148px] overflow-hidden border-lilac p-4 shadow-sm sm:min-h-[172px] rounded-2xl">
        {/* Background WebP (Responsive Mobile & Desktop) */}
        <div className="absolute inset-0 z-0 opacity-25">
          <Image
            src="/images/winter/mobile/seoul-christmas-lights.webp"
            alt="Seoul Christmas Lights"
            fill
            sizes="(max-width: 712px) 100vw, 100vw"
            className="object-cover min-[712px]:hidden"
            priority
          />
          <Image
            src="/images/winter/desktop/seoul-christmas-lights.webp"
            alt="Seoul Christmas Lights"
            fill
            sizes="100vw"
            className="hidden object-cover min-[712px]:block"
            priority
          />
        </div>
        <div className="absolute inset-0 z-[1] bg-gradient-to-r from-surface/95 via-surface/85 to-surface/55" aria-hidden="true" />

        {/* Decorative Christmas Tree Sticker */}
        <div className="pointer-events-none absolute bottom-2 right-2 z-10 opacity-70 sm:bottom-3 sm:right-3">
          <Image
            src="/decorations/stickers/sheet-02-christmas-tree.png"
            alt="Decorative Tree"
            width={48}
            height={48}
            className="h-10 w-10 sm:h-12 sm:w-12"
          />
        </div>

        <div className="relative z-20 flex min-h-[116px] items-center justify-between gap-3 sm:min-h-[132px] sm:gap-5">
          <div className="min-w-0 flex-1">
            <span className="inline-flex rounded-full bg-primary px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-sm sm:text-[11px]">
              Korea Winter Adventure
            </span>
            <h1 className="mt-2 break-words font-heading text-[clamp(1.5rem,4vw,2.25rem)] font-extrabold leading-[1.1] text-ink">
              {tripName}
            </h1>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-ink/85 sm:text-sm">
              {dateRange} • South Korea
            </p>
          </div>

          <Image
            src="/mascots/dubu/dubu-happy.png"
            alt="Dubu Happy"
            width={80}
            height={80}
            className="h-16 w-16 shrink-0 object-contain sm:h-20 sm:w-20 lg:h-24 lg:w-24"
          />
        </div>
      </Card>

      {/* Dynamic Summary Dashboard Cards Grid */}
      <div className="grid w-full min-w-0 grid-cols-1 min-[340px]:grid-cols-2 min-[1024px]:grid-cols-4 gap-3 min-[712px]:gap-4">
        {overviewCards.map((card, index) => (
          <OverviewNavigationCard
            key={card.title}
            href={card.href}
            title={card.title}
            subtitle={card.subtitle}
            meta={card.meta}
            icon={card.icon}
            className={
              overviewCards.length % 2 === 1 && index === overviewCards.length - 1
                ? 'col-span-1 min-[340px]:col-span-2 min-[1024px]:col-span-1'
                : undefined
            }
          />
        ))}
      </div>

      {/* Dubu CTA Section */}
      <Card variant="frosted" className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-lilac relative overflow-hidden rounded-2xl">
        <div className="flex items-center space-x-3">
          <Image
            src="/mascots/dubu/dubu-welcome.png"
            alt="Dubu Welcome"
            width={56}
            height={56}
            className="w-12 h-12 sm:w-14 sm:h-14 object-contain flex-shrink-0"
          />
          <div>
            <h3 className="text-[18px] font-semibold text-ink">Need recommendations for Korea?</h3>
            <p className="text-xs font-normal text-ink/70">Ask Dubu for winter cafes, transport tips, or local dining.</p>
          </div>
        </div>
        <AskDubuButton tripId={tripId} mode="contextual" className="w-full flex-shrink-0 sm:w-auto h-12 rounded-[14px]" />
      </Card>
    </TripModulePage>
  );
}


