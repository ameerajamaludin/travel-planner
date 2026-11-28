import React from 'react';
import Image from 'next/image';
import { Card } from '@/components/ui/Card';

export interface EmptyStateProps {
  illustration: string;
  illustrationAlt: string;
  title: string;
  description?: string;
  supportingText?: string;
  action?: React.ReactNode;
  className?: string;
}

/**
 * Shared responsive empty and coming-soon state.
 * Standardises the approved Itinerary glass card, scenic backdrop,
 * illustration size, typography, padding, and action layout.
 */
export function EmptyState({
  illustration,
  illustrationAlt,
  title,
  description,
  supportingText,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <Card
      variant="glass"
      className={`relative overflow-hidden space-y-4 rounded-2xl border-lilac px-4 py-10 text-center shadow-sm sm:px-6 ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 z-0 opacity-15" aria-hidden="true">
        <Image
          src="/images/winter/mobile/korea-train-window.webp"
          alt=""
          fill
          className="object-cover"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-md space-y-3">
        <Image
          src={illustration}
          alt={illustrationAlt}
          width={140}
          height={140}
          className="mx-auto h-28 w-28 object-contain"
        />

        <div className="space-y-1.5">
          <h3 className="text-[16px] font-semibold text-ink">{title}</h3>
          {description && (
            <p className="text-xs font-normal text-ink/70">{description}</p>
          )}
          {supportingText && (
            <p className="text-xs font-medium text-ink/60">{supportingText}</p>
          )}
        </div>

        {action && (
          <div className="flex flex-col items-center justify-center gap-2 pt-2 sm:flex-row">
            {action}
          </div>
        )}
      </div>
    </Card>
  );
}