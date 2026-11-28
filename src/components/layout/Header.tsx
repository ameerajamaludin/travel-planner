'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { User, LogOut, ChevronDown, Compass } from 'lucide-react';
import { executeSignOut } from '@/lib/auth/sign-out';
import { PwaInstallPrompt } from '@/components/ui/PwaInstallPrompt';
import { OfflineIndicator } from '@/components/ui/OfflineIndicator';
import { ProfileModal } from '@/components/ui/ProfileModal';
import { APP_NAME } from '@/lib/constants/branding';

interface HeaderProps {
  currentTripId?: string;
  tripName?: string;
  trips?: Array<{ id: string; name: string }>;
  userEmail?: string;
}

export const Header: React.FC<HeaderProps> = ({
  currentTripId,
  tripName,
  trips = [],
  userEmail,
}) => {
  const params = useParams();
  const routeTripId = (params?.tripId as string) || undefined;
  const activeTripId = currentTripId || routeTripId;
  const activeTrip = trips.find((t) => t.id === activeTripId);
  const activeTripName = tripName || activeTrip?.name;

  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const [isProfileOpen, setIsProfileOpen] = React.useState(false);

  const handleSignOut = async () => {
    await executeSignOut();
  };

  return (
    <header className="sticky top-0 z-30 flex h-[56px] w-full min-w-0 items-center justify-between border-b border-lilac/40 bg-surface/90 px-3 backdrop-blur-md sm:h-[64px] sm:px-6">
      {/* Left: App Brand Logo (Mobile only - desktop sidebar handles logo) & Active Trip Context */}
      <div className="flex min-w-0 flex-1 items-center space-x-2">
        <Link href="/trips" className="flex flex-shrink-0 items-center md:hidden">
          <Image
            src="/brand/wordmark.svg"
            alt={APP_NAME}
            width={120}
            height={33}
            className="h-8 w-auto"
            priority
          />
        </Link>

        {/* Trip Switcher Dropdown */}
        {activeTripName ? (
          <div className="relative min-w-0 ml-1 md:ml-0">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex max-w-full items-center space-x-1.5 rounded-xl border border-lilac/60 bg-frosted px-2 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-lilac/30 focus:outline-none focus:ring-2 focus:ring-primary sm:px-3"
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
            >
              <Compass size={14} className="text-primary flex-shrink-0" />
              <span className="max-w-[72px] truncate sm:max-w-[200px]">{activeTripName}</span>
              <ChevronDown size={14} className="text-ink/80 flex-shrink-0" />
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 mt-2 w-56 bg-surface rounded-2xl shadow-xl border border-lilac/60 py-2 z-50">
                <div className="px-3 py-1 text-[11px] font-bold text-ink/70 uppercase tracking-wider">
                  Switch Trip
                </div>
                {trips.length > 0 ? (
                  trips.map((t) => (
                    <Link
                      key={t.id}
                      href={`/trips/${t.id}/overview`}
                      prefetch={true}
                      onClick={() => setDropdownOpen(false)}
                      className={`block px-3 py-2 text-sm text-ink hover:bg-lilac/20 transition-colors ${
                        t.id === activeTripId ? 'font-bold text-primary bg-lilac/30' : ''
                      }`}
                    >
                      {t.name}
                    </Link>
                  ))
                ) : (
                  <div className="px-3 py-1.5 text-xs text-ink/70">No other trips found</div>
                )}
                <div className="border-t border-lilac/40 mt-1 pt-1 px-2">
                  <Link
                    href="/trips"
                    onClick={() => setDropdownOpen(false)}
                    className="block text-center py-1.5 text-xs font-semibold text-primary hover:underline"
                  >
                    + Manage / All Trips
                  </Link>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="hidden md:block text-xs font-semibold text-ink/80">
            {APP_NAME}
          </div>
        )}
      </div>

      {/* Right: User Menu, Offline Indicator & PWA Install */}
      <div className="relative ml-2 flex flex-shrink-0 items-center space-x-1 sm:ml-4 sm:space-x-3">
        <OfflineIndicator />
        <PwaInstallPrompt />
        <div className="relative">
          <button
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className={`p-2 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-primary ${
              isProfileOpen ? 'bg-lilac/40 text-primary' : 'text-ink/80 hover:text-ink hover:bg-lilac/30'
            }`}
            title="Profile Settings"
            aria-label="Open Profile Settings"
            aria-expanded={isProfileOpen}
          >
            <User size={18} />
          </button>

          {/* Anchored Popover */}
          <ProfileModal
            isOpen={isProfileOpen}
            onClose={() => setIsProfileOpen(false)}
          />
        </div>
        <button
          onClick={handleSignOut}
          className="p-2 text-ink/80 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors flex items-center space-x-1"
          title="Sign out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
};



