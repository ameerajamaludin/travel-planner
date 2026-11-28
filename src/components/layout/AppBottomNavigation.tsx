'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { BottomNavigation } from '@/components/layout/BottomNavigation';
import { BottomTabBar } from '@/components/layout/BottomTabBar';

/** Route adapter for rolling the responsive bottom navigation out module by module. */
export const AppBottomNavigation: React.FC = () => {
  const pathname = usePathname();
  const isItineraryRoute = /^\/trips\/[^/]+\/itinerary(?:\/|$)/.test(pathname ?? '');

  return isItineraryRoute ? <BottomNavigation /> : <BottomTabBar />;
};