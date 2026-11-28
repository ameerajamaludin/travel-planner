'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ChevronDown, Compass, LogOut, Menu, User } from 'lucide-react';
import { executeSignOut } from '@/lib/auth/sign-out';
import { OfflineIndicator } from '@/components/ui/OfflineIndicator';
import { ProfileModal } from '@/components/ui/ProfileModal';
import { PwaInstallPrompt } from '@/components/ui/PwaInstallPrompt';
import { APP_NAME } from '@/lib/constants/branding';

interface TopNavigationProps {
  currentTripId?: string;
  tripName?: string;
  trips?: Array<{ id: string; name: string }>;
}

/**
 * Mobile-first top navigation for trip modules. Itinerary is the first route
 * using this variant; desktop continues to use the existing shared Header.
 */
export const TopNavigation: React.FC<TopNavigationProps> = ({
  currentTripId,
  tripName,
  trips = [],
}) => {
  const params = useParams<{ tripId?: string }>();
  const routeTripId = params?.tripId;
  const activeTripId = currentTripId || routeTripId;
  const activeTrip = trips.find((trip) => trip.id === activeTripId);
  const activeTripName = tripName || activeTrip?.name;
  const [isTripMenuOpen, setIsTripMenuOpen] = React.useState(false);
  const [isOverflowMenuOpen, setIsOverflowMenuOpen] = React.useState(false);
  const [isProfileOpen, setIsProfileOpen] = React.useState(false);
  const tripMenuRef = React.useRef<HTMLDivElement>(null);
  const overflowMenuRef = React.useRef<HTMLDivElement>(null);
  const overflowTriggerRef = React.useRef<HTMLButtonElement>(null);

  const closeMenus = React.useCallback(() => {
    setIsTripMenuOpen(false);
    setIsOverflowMenuOpen(false);
  }, []);

  React.useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (tripMenuRef.current && !tripMenuRef.current.contains(target)) {
        setIsTripMenuOpen(false);
      }
      if (overflowMenuRef.current && !overflowMenuRef.current.contains(target)) {
        setIsOverflowMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMenus();
        overflowTriggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [closeMenus]);

  const handleSignOut = async () => {
    closeMenus();
    await executeSignOut();
  };

  return (
    <header className="sticky top-0 z-30 w-full min-w-0 shrink-0 border-b border-lilac/40 bg-surface/90 px-4 pb-3 pt-[env(safe-area-inset-top)] backdrop-blur-md min-[712px]:hidden">
      <div className="mx-auto flex w-full min-w-0 max-w-md flex-col gap-2">
        <div className="flex h-12 min-w-0 items-center justify-between gap-3">
          <Link href="/trips" className="flex flex-shrink-0 items-center" aria-label="All trips">
          <Image
            src="/brand/wordmark.svg"
            alt={APP_NAME}
            width={120}
            height={33}
            className="h-8 w-auto"
            priority
          />
        </Link>

          <div className="flex flex-shrink-0 items-center gap-2">
            <OfflineIndicator />

            <div ref={overflowMenuRef} className="relative flex-shrink-0">
              <button
                ref={overflowTriggerRef}
                type="button"
                onClick={() => {
                  setIsOverflowMenuOpen((isOpen) => !isOpen);
                  setIsTripMenuOpen(false);
                }}
                className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${isOverflowMenuOpen ? 'bg-lilac/40 text-primary' : 'text-ink/80 hover:bg-lilac/30 hover:text-ink'}`}
                aria-label="Open more navigation actions"
                aria-expanded={isOverflowMenuOpen}
                aria-haspopup="menu"
              >
                <Menu size={20} />
              </button>

              {isOverflowMenuOpen && (
                <div className="absolute right-0 z-50 mt-2 w-56 max-w-[calc(100vw-2rem)] rounded-2xl border border-lilac/60 bg-surface p-1.5 shadow-xl" role="menu" aria-label="More navigation actions">
                  <PwaInstallPrompt presentation="menu-item" onActivate={() => setIsOverflowMenuOpen(false)} />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsProfileOpen(true);
                      setIsOverflowMenuOpen(false);
                    }}
                    className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-ink transition-colors hover:bg-frosted active:bg-lilac/30"
                  >
                    <User size={16} className="flex-shrink-0 text-primary" />
                    <span>Profile settings</span>
                  </button>
                  <div className="my-1 border-t border-lilac/40" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleSignOut()}
                    className="flex min-h-[44px] w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-rose-600 transition-colors hover:bg-rose-50/80 active:bg-rose-100"
                  >
                    <LogOut size={16} className="flex-shrink-0 text-rose-500" />
                    <span>Sign out</span>
                  </button>
                </div>
              )}

              <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
            </div>
          </div>
        </div>

        <div ref={tripMenuRef} className="relative min-w-0 w-full">
          {activeTripName ? (
            <button
              type="button"
              onClick={() => {
                setIsTripMenuOpen((isOpen) => !isOpen);
                setIsOverflowMenuOpen(false);
              }}
              className="flex min-h-[44px] w-full items-center gap-2 rounded-xl border border-lilac/60 bg-frosted px-3 text-left text-xs font-semibold text-ink transition-colors hover:bg-lilac/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              title={activeTripName}
              aria-label={`Switch trip. Current trip: ${activeTripName}`}
              aria-expanded={isTripMenuOpen}
              aria-haspopup="menu"
            >
              <Compass size={14} className="flex-shrink-0 text-primary" />
              <span className="min-w-0 flex-1 truncate">{activeTripName}</span>
              <ChevronDown size={16} className="flex-shrink-0 text-ink/80" />
            </button>
          ) : (
            <div className="flex min-h-[44px] w-full items-center rounded-xl border border-lilac/60 bg-frosted px-3 text-xs font-semibold text-ink/80">
              {APP_NAME}
            </div>
          )}

          {isTripMenuOpen && (
            <div className="absolute left-0 z-50 mt-2 w-full max-w-[calc(100vw-2rem)] rounded-2xl border border-lilac/60 bg-surface p-1.5 shadow-xl" role="menu" aria-label="Switch trip">
              <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-ink/70">
                {activeTripName}
              </div>
              <div className="max-h-56 overflow-y-auto">
                {trips.length > 0 ? trips.map((trip) => (
                  <Link
                    key={trip.id}
                    href={`/trips/${trip.id}/overview`}
                    prefetch={true}
                    onClick={() => setIsTripMenuOpen(false)}
                    role="menuitem"
                    className={`block rounded-xl px-2.5 py-2 text-sm transition-colors hover:bg-frosted ${trip.id === activeTripId ? 'bg-lilac/30 font-bold text-primary' : 'text-ink'}`}
                  >
                    <span className="block truncate" title={trip.name}>{trip.name}</span>
                  </Link>
                )) : (
                  <p className="px-2.5 py-2 text-xs text-ink/70">No other trips found</p>
                )}
              </div>
              <div className="mt-1 border-t border-lilac/40 pt-1">
                <Link href="/trips" onClick={() => setIsTripMenuOpen(false)} className="block rounded-xl px-2.5 py-2 text-xs font-bold text-primary hover:bg-frosted">
                  Manage all trips
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};