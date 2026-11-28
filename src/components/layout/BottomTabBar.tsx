'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import { Home, Calendar, Wallet, Files, Sparkles } from 'lucide-react';

interface BottomTabBarProps {
  tripId?: string;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({ tripId: propTripId }) => {
  const pathname = usePathname();
  const params = useParams();
  const activeTripId = (params?.tripId as string) || propTripId;

  const basePath = activeTripId ? `/trips/${activeTripId}` : '/trips';

  const tabs = [
    { name: 'Home', href: activeTripId ? `${basePath}/overview` : '/trips', icon: Home },
    { name: 'Plan', href: activeTripId ? `${basePath}/itinerary` : '/trips', icon: Calendar },
    { name: 'Budget', href: activeTripId ? `${basePath}/budget` : '/trips', icon: Wallet },
    { name: 'Offline', href: activeTripId ? `${basePath}/offline` : '/trips', icon: Files },
    { name: 'Dubu', href: activeTripId ? `${basePath}/chat` : '/trips', icon: Sparkles },
  ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-lilac/50 bg-surface/95 px-2 pt-1 pb-[calc(0.25rem+env(safe-area-inset-bottom))] shadow-lg backdrop-blur-md min-[712px]:hidden"
      aria-label="Mobile Navigation Bar"
    >
      <div className="mx-auto flex h-14 max-w-md items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href || (tab.name !== 'Home' && Boolean(pathname?.startsWith(tab.href)));


          return (
            <Link
              key={tab.name}
              href={tab.href}
              prefetch={true}
              className={`flex h-full min-h-[44px] min-w-0 flex-1 flex-col items-center justify-center text-xs font-medium transition-colors ${
                isActive ? 'text-primary font-bold' : 'text-ink/80 hover:text-ink'
              }`}
            >
              <div
                className={`p-1 rounded-xl transition-all ${
                  isActive ? 'bg-lilac/60 text-primary scale-110' : ''
                }`}
              >
                <Icon size={20} />
              </div>
              <span className="mt-0.5 text-[10px]">{tab.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
