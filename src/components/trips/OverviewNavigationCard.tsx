'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';

export interface OverviewNavigationCardProps {
  /** Target navigation route URL */
  href: string;
  /** Primary title (e.g. "Itinerary", "Budget", "Offline Travel", "Ask Dubu") */
  title: string;
  /** Subtitle / secondary description */
  subtitle: string;
  /** Metadata text for card footer */
  meta: string;
  /** Feature illustration icon path */
  icon: string;
  /** Optional container class name */
  className?: string;
}

/**
 * Shared reusable navigation card component for trip overview dashboard.
 * Supports full-card clickability, subtle chevron navigation indicator,
 * hover, active/pressed, and keyboard focus states, with consistent card height.
 */
export function OverviewNavigationCard({
  href,
  title,
  subtitle,
  meta,
  icon,
  className = '',
}: OverviewNavigationCardProps) {
  return (
    <Link
      href={href}
      className={`group block min-w-0 h-full rounded-2xl transition-[transform,box-shadow] duration-200 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-primary/50 motion-reduce:transition-none ${className}`}
    >
      <Card
        variant="surface"
        className="p-4 h-full flex flex-col justify-between space-y-3 rounded-2xl border border-lilac/50 transition-[border-color,box-shadow] duration-200 group-hover:border-primary group-hover:shadow-md motion-reduce:transition-none min-w-0"
      >
        <div className="flex items-start justify-between gap-2 min-w-0">
          <div className="flex items-center space-x-3 min-w-0 flex-1">
            <Image
              src={icon}
              alt=""
              width={40}
              height={40}
              className="w-10 h-10 flex-shrink-0 object-contain"
            />
            <div className="min-w-0 flex-1">
              <h3 className="text-[16px] font-semibold text-ink leading-snug group-hover:text-primary transition-colors truncate">
                {title}
              </h3>
              <p className="text-xs font-normal text-ink/70 truncate">{subtitle}</p>
            </div>
          </div>
          <ChevronRight
            size={16}
            className="flex-shrink-0 text-ink/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all mt-1"
            aria-hidden="true"
          />
        </div>
        <div className="pt-2.5 border-t border-lilac/40 text-xs font-normal text-ink/70 truncate">
          {meta}
        </div>
      </Card>
    </Link>
  );
}
