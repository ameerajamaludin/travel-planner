'use client';

import React from 'react';

interface ActiveTripTrackerProps {
  tripId: string;
}

const lastPersistedTripIdRef = { current: '' };

export const ActiveTripTracker: React.FC<ActiveTripTrackerProps> = ({ tripId }) => {
  React.useEffect(() => {
    if (!tripId || lastPersistedTripIdRef.current === tripId) {
      return;
    }

    lastPersistedTripIdRef.current = tripId;

    fetch('/api/v1/user/active-trip', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tripId }),
    }).catch(() => {
      // Graceful fallback if offline or request fails
    });
  }, [tripId]);

  return null;
};
