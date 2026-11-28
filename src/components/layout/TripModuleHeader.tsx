'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';

/**
 * Props for the shared TripModuleHeader component.
 */
export interface TripModuleHeaderProps {
  /** Main module title (e.g. "Trip Itinerary", "Trip Budget", "Trip Bookings", "Trip Overview", "Offline") */
  title: string;
  /** Optional module description or subtitle */
  subtitle?: string;
  /** Feature icon asset path (e.g. "/illustrations/features/feature-itinerary.svg") or ReactNode */
  icon?: string | React.ReactNode;
  /** Back navigation URL path (e.g. "/trips/123/overview" or "/trips") */
  backHref?: string;
  /** Optional back button aria-label / title */
  backLabel?: string;
  /** Optional right-side contextual action buttons or elements */
  actions?: React.ReactNode;
  /**
   * Optional compact mobile presentation. `cardless` is intended for approved
   * module-specific mobile rollouts while the existing banner remains at md+.
   */
  mobileVariant?: 'default' | 'cardless';
  /** Optional additional CSS classes for container */
  className?: string;
}

/**
 * Shared reusable header banner component for Trip modules.
 * Standardises header typography, illustrated module icons, back navigation,
 * rounded-2xl frosted glass card styling, and right-side contextual actions.
 * The optional `mobileVariant="cardless"` keeps the existing banner at md+
 * while providing the approved compact, cardless mobile composition.
 *
 * @example
 * ```tsx
 * <TripModuleHeader
 *   title="Trip Budget"
 *   subtitle="Plan and manage your travel money"
 *   icon="/illustrations/features/feature-budget.svg"
 *   backHref={`/trips/${tripId}/overview`}
 * />
 * ```
 */
export function TripModuleHeader({
  title,
  subtitle,
  icon,
  backHref,
  backLabel = 'Back',
  actions,
  mobileVariant = 'default',
  className = '',
}: TripModuleHeaderProps) {
  if (mobileVariant === 'cardless') {
    return (
      <>
        <div className={`space-y-[18px] md:hidden ${className}`}>
          {backHref && (
            <Link
              href={backHref}
              aria-label={backLabel}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl py-2 pr-2 text-sm font-medium text-ink/70 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              title={backLabel}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>{backLabel}</span>
            </Link>
          )}

          <div className="flex min-w-0 items-center gap-3">
            {icon && (
              typeof icon === 'string' ? (
                <Image
                  src={icon}
                  alt=""
                  width={32}
                  height={32}
                  className="h-8 w-8 flex-shrink-0 object-contain"
                />
              ) : (
                <div className="flex-shrink-0">{icon}</div>
              )
            )}
            <h1 className="min-w-0 text-[24px] font-semibold leading-tight text-ink">
              {title}
            </h1>
          </div>

          {subtitle && (
            <p className="text-sm font-normal leading-relaxed text-ink/70">
              {subtitle}
            </p>
          )}

          {actions && (
            <div className="flex min-w-0 flex-wrap items-center justify-start gap-2">
              {actions}
            </div>
          )}
        </div>

        <div
          className={`hidden min-w-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-lilac/40 bg-frosted/80 p-3 shadow-sm md:flex ${className}`}
        >
          <div className="flex min-w-0 items-center space-x-2.5">
            {backHref && (
              <Link
                href={backHref}
                aria-label={backLabel}
                className="flex min-h-[44px] min-w-[44px] flex-shrink-0 items-center justify-center rounded-xl border border-lilac/50 bg-surface p-2 text-ink/80 transition-all hover:bg-lilac/30 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                title={backLabel}
              >
                <ArrowLeft size={18} />
              </Link>
            )}

            {icon && (
              typeof icon === 'string' ? (
                <Image
                  src={icon}
                  alt=""
                  width={32}
                  height={32}
                  className="h-8 w-8 flex-shrink-0 object-contain"
                />
              ) : (
                <div className="flex-shrink-0">{icon}</div>
              )
            )}

            <div className="min-w-0">
              <h1 className="truncate text-[22px] font-bold leading-tight text-ink sm:text-[24px]">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-0.5 truncate text-xs font-normal text-ink/70">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {actions && (
            <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto sm:flex-shrink-0">
              {actions}
            </div>
          )}
        </div>
      </>
    );
  }

  return (
    <div
      className={`flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-lilac/40 bg-frosted/80 p-3 shadow-sm sm:p-3.5 ${className}`}
    >
        <div className="flex min-w-0 items-center space-x-2.5">
        {backHref && (
          <Link
            href={backHref}
            aria-label={backLabel}
            className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-surface hover:bg-lilac/30 border border-lilac/50 text-ink/80 hover:text-primary transition-all flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            title={backLabel}
          >
            <ArrowLeft size={18} />
          </Link>
        )}

        {icon && (
          typeof icon === 'string' ? (
            <Image
              src={icon}
              alt=""
              width={32}
              height={32}
              className="w-8 h-8 object-contain flex-shrink-0"
            />
          ) : (
            <div className="flex-shrink-0">{icon}</div>
          )
        )}

        <div className="min-w-0">
          <h1 className="text-[22px] sm:text-[24px] font-bold text-ink leading-tight truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs font-normal text-ink/70 truncate mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {actions && (
        <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto sm:flex-shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}