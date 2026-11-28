'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useParams } from 'next/navigation';
import { Home, Calendar, Wallet, Files, Sparkles, Settings, User } from 'lucide-react';
import { APP_NAME, APP_TAGLINE } from '@/lib/constants/branding';

interface DesktopSidebarProps {
  tripId?: string;
  tripName?: string;
}

const sidebarLinkBase = 'flex min-h-[44px] items-center justify-center rounded-xl px-2.5 py-3 text-sm font-medium transition-[color,background-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas motion-reduce:transition-none min-[1024px]:justify-start min-[1024px]:space-x-3 min-[1024px]:px-3';
const sidebarLinkInactive = 'bg-transparent text-ink/80 hover:bg-lilac/30 hover:text-ink';
const sidebarLinkActive = 'bg-lilac/70 font-semibold text-primary';

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({ tripId: propTripId, tripName }) => {
  const pathname = usePathname();
  const params = useParams<{ tripId?: string }>();
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  // Route hooks can resolve differently while hydrating a shared layout. Render
  // the same compact navigation shell on the server and first client paint, then
  // apply the client route after mount. Width and logo variants stay CSS-driven.
  const activeTripId = isMounted ? params?.tripId ?? propTripId : propTripId;
  const activePathname = isMounted ? pathname : null;

  const basePath = activeTripId ? `/trips/${activeTripId}` : '/trips';

  const navItems = [
    { name: 'Home', href: activeTripId ? `${basePath}/overview` : '/trips', icon: Home },
    { name: 'Plan (Itinerary)', href: activeTripId ? `${basePath}/itinerary` : '/trips', icon: Calendar },
    { name: 'Budget', href: activeTripId ? `${basePath}/budget` : '/trips', icon: Wallet },
    { name: 'Offline', href: activeTripId ? `${basePath}/offline` : '/trips', icon: Files },
    { name: 'Ask Dubu', href: activeTripId ? `${basePath}/chat` : '/trips', icon: Sparkles },
  ];

  return (
    <aside className="hidden min-[712px]:flex min-h-screen w-16 flex-shrink-0 flex-col border-r border-lilac/50 bg-surface/80 p-2 backdrop-blur-md transition-[width] duration-300 min-[1024px]:w-64 min-[1024px]:p-4 motion-reduce:transition-none">
      {/* Brand Header */}
      <div className="mb-2 flex flex-col items-center px-1 py-3 min-[1024px]:items-start min-[1024px]:px-3">
        <Link href="/trips" className="flex items-center justify-center">
          <Image
            src="/brand/brand-symbol.svg"
            alt={APP_NAME}
            width={36}
            height={36}
            className="block h-9 w-9 object-contain min-[1024px]:hidden"
            priority
          />
          <Image
            src="/brand/logo-horizontal.svg"
            alt={APP_NAME}
            width={180}
            height={50}
            className="hidden h-10 w-auto min-[1024px]:block"
            priority
          />
        </Link>
        <p className="mt-1 hidden text-xs font-medium text-ink/80 min-[1024px]:block">{APP_TAGLINE}</p>
      </div>

      {/* Active Trip Context Header (Full view on lg) */}
      {tripName && (
        <div className="mx-2 mb-4 hidden rounded-xl border border-lilac/60 bg-frosted p-3 min-[1024px]:block">
          <p className="text-[11px] font-semibold uppercase text-primary tracking-wider">Active Trip</p>
          <p className="text-sm font-bold text-ink truncate">{tripName}</p>
        </div>
      )}

      {/* Navigation Items */}
      <nav className="flex-1 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.name === 'Home'
            ? activePathname === item.href
            : Boolean(activeTripId && (activePathname === item.href || activePathname?.startsWith(`${item.href}/`)));

          return (
            <Link
              key={item.name}
              href={item.href}
              prefetch={true}
              title={item.name}
              aria-current={isActive ? 'page' : undefined}
              className={`${sidebarLinkBase} ${isActive ? sidebarLinkActive : sidebarLinkInactive}`}
            >
              <Icon size={20} className="flex-shrink-0" />
              <span className="hidden truncate min-[1024px]:inline">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Settings & User Profile Footer */}
      <div className="space-y-1.5 border-t border-lilac/40 pt-4">
        <Link
          href="/settings/profile"
          title="Profile Settings"
          className={`${sidebarLinkBase} ${sidebarLinkInactive} py-2.5`}
        >
          <User size={20} className="flex-shrink-0" />
          <span className="hidden truncate min-[1024px]:inline">Profile Settings</span>
        </Link>
        <Link
          href="/settings/account"
          title="Account Settings"
          className={`${sidebarLinkBase} ${sidebarLinkInactive} py-2.5`}
        >
          <Settings size={20} className="flex-shrink-0" />
          <span className="hidden truncate min-[1024px]:inline">Account Settings</span>
        </Link>
      </div>
    </aside>
  );
};


