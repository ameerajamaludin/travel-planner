'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function ResearchPageRedirect() {
  const params = useParams();
  const router = useRouter();
  const tripId = (params?.tripId as string) || '';

  React.useEffect(() => {
    if (tripId) {
      router.replace(`/trips/${tripId}/offline`);
    } else {
      router.replace('/trips');
    }
  }, [tripId, router]);

  return (
    <div className="flex items-center justify-center min-h-[60vh] p-6">
      <LoadingSpinner label="Redirecting to Offline Travel Hub..." />
    </div>
  );
}

