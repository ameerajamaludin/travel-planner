'use client';

import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/lib/offline/use-online-status';

export const OfflineReadOnlyBanner: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="bg-amber-50 border border-amber-200 text-amber-900 px-4 py-2.5 rounded-2xl text-xs font-semibold flex items-center space-x-2 shadow-sm animate-pulse mb-4">
      <WifiOff size={16} className="text-amber-700 flex-shrink-0" />
      <span>
        You're in offline mode. Your saved travel plans are available to view. Reconnect to the internet to make changes.
      </span>
    </div>
  );
};
