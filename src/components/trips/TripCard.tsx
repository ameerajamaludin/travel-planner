import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Calendar } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import type { TripDTO } from '@/types/trip';

interface TripCardProps {
  trip: TripDTO;
  className?: string;
}

export function parseTripDate(date: string): Date | null {
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatTripDates(startDate: string | null, endDate: string | null): string {
  if (!startDate || !endDate) return 'Dates TBD';

  const start = parseTripDate(startDate);
  const end = parseTripDate(endDate);
  if (!start || !end) return `${startDate} to ${endDate}`;

  const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', timeZone: 'UTC' });
  const month = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });
  const year = new Intl.DateTimeFormat('en-GB', { year: 'numeric', timeZone: 'UTC' });

  if (start.getUTCFullYear() === end.getUTCFullYear() && start.getUTCMonth() === end.getUTCMonth()) {
    return `${day.format(start)}–${day.format(end)} ${month.format(end)} ${year.format(end)}`;
  }

  return `${day.format(start)} ${month.format(start)} ${year.format(start)} – ${day.format(end)} ${month.format(end)} ${year.format(end)}`;
}

export function formatMyr(minorUnits: number): string {
  return `RM ${(minorUnits / 100).toLocaleString('en-MY', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function TripCard({ trip, className = '' }: TripCardProps) {
  const statusLabel = `${trip.status.charAt(0).toUpperCase()}${trip.status.slice(1)}`;

  return (
    <Link
      href={`/trips/${trip.id}/overview`}
      prefetch={true}
      className={`group block min-w-0 rounded-2xl transition-[transform] duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 motion-reduce:transition-none ${className}`}
    >
      <Card variant="surface" className="flex h-full flex-col overflow-hidden p-0 sm:p-0 lg:p-0 transition-[border-color,box-shadow] duration-200 group-hover:border-primary group-hover:shadow-md motion-reduce:transition-none">
        <div className="relative aspect-video overflow-hidden rounded-t-2xl bg-lilac/60">
          <Image
            src="/images/winter/mobile/seoul-winter-skyline.webp"
            alt=""
            fill
            sizes="50vw"
            className="object-cover min-[712px]:hidden"
          />
          <Image
            src="/images/winter/desktop/seoul-winter-skyline.webp"
            alt=""
            fill
            sizes="50vw"
            className="hidden object-cover min-[712px]:block"
          />
          <div className="absolute inset-0 bg-ink/15" aria-hidden="true" />
        </div>

        <div className="flex flex-1 flex-col justify-between p-4">
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <h3 className="min-w-0 flex-1 break-words text-[16px] font-semibold leading-snug text-ink transition-colors group-hover:text-primary">
                {trip.name}
              </h3>
              <span className="flex-shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-extrabold uppercase text-primary">
                {statusLabel}
              </span>
            </div>
            <div className="flex items-start space-x-1.5 text-sm font-normal text-ink/70">
              <Calendar size={13} className="flex-shrink-0 text-ink/50" />
              <span className="min-w-0 break-words">{formatTripDates(trip.startDate, trip.endDate)}</span>
            </div>
          </div>

          <div className="mt-4 flex min-w-0 items-center justify-between gap-2 border-t border-lilac/40 pt-3 text-xs">
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-ink/50">Budget Pool</span>
              <span className="text-sm font-semibold text-ink">{formatMyr(trip.additionalFundsMinor)}</span>
            </div>
            <span className="inline-flex shrink-0 items-center text-sm font-normal text-primary transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">
              View trip <ArrowRight size={14} className="ml-1" />
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}