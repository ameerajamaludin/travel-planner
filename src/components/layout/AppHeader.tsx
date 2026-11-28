'use client';

import React from 'react';
import { Header } from '@/components/layout/Header';
import { TopNavigation } from '@/components/layout/TopNavigation';

interface AppHeaderProps {
  trips: Array<{ id: string; name: string }>;
}

/** Shared responsive app-shell navigation for all protected application routes. */
export const AppHeader: React.FC<AppHeaderProps> = ({ trips }) => {
  return (
    <>
      <TopNavigation trips={trips} />
      <div className="hidden min-[712px]:block">
        <Header trips={trips} />
      </div>
    </>
  );
};