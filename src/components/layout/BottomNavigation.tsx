'use client';

import React from 'react';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import { Calendar, Files, Home, Sparkles, Wallet } from 'lucide-react';

interface BottomNavigationProps {
  tripId?: string;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

/** Mobile five-destination navigation. Itinerary is the first module using this variant. */
export const BottomNavigation: React.FC<BottomNavigationProps> = ({ tripId: propTripId }) => {
  const pathname = usePathname();
  const params = useParams<{ tripId?: string }>();
  const activeTripId = params?.tripId ?? propTripId;
  const [isKeyboardOpen, setIsKeyboardOpen] = React.useState(false);

  const basePath = activeTripId ? `/trips/${activeTripId}` : '/trips';
  const items: NavItem[] = [
    { label: 'Home', href: activeTripId ? `${basePath}/overview` : '/trips', icon: Home },
    { label: 'Plan', href: activeTripId ? `${basePath}/itinerary` : '/trips', icon: Calendar },
    { label: 'Budget', href: activeTripId ? `${basePath}/budget` : '/trips', icon: Wallet },
    { label: 'Offline', href: activeTripId ? `${basePath}/offline` : '/trips', icon: Files },
    { label: 'Dubu', href: activeTripId ? `${basePath}/chat` : '/trips', icon: Sparkles },
  ];

  React.useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    const updateKeyboardState = () => {
      const keyboardHeight = window.innerHeight - viewport.height;
      const nextKeyboardOpen = keyboardHeight > 150;
      setIsKeyboardOpen(nextKeyboardOpen);
    };

    updateKeyboardState();
    viewport.addEventListener('resize', updateKeyboardState);
    viewport.addEventListener('scroll', updateKeyboardState);
    return () => {
      viewport.removeEventListener('resize', updateKeyboardState);
      viewport.removeEventListener('scroll', updateKeyboardState);
    };
  }, []);

  const isItemActive = (href: string) => pathname === href || pathname?.startsWith(`${href}/`);

  return (
    <nav
      className={`fixed bottom-0 left-0 right-0 z-40 px-3 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 transition-transform duration-200 min-[712px]:hidden ${
        isKeyboardOpen ? 'pointer-events-none translate-y-full' : 'translate-y-0'
      }`}
      aria-label="Trip navigation"
      aria-hidden={isKeyboardOpen}
    >
      <div className="mx-auto grid h-16 max-w-md grid-cols-5 rounded-2xl border border-lilac/50 bg-surface/95 px-1 shadow-lg backdrop-blur-md">
        {items.map((item) => {
            const Icon = item.icon;
            const isActive = isItemActive(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                prefetch={true}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[44px] min-w-0 flex-col items-center justify-center text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive ? 'font-bold text-primary' : 'text-ink/80 hover:text-ink'
                }`}
              >
                <span className={`flex h-7 w-7 items-center justify-center rounded-full px-1.5 transition-transform ${isActive ? 'scale-105 bg-lilac/70 text-primary' : ''}`}>
                  <Icon size={18} />
                </span>
                <span className="mt-1 max-w-full truncate px-1 text-[10px] leading-none">{item.label}</span>
              </Link>
            );
          })}
      </div>
    </nav>
  );
};