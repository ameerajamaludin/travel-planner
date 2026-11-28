import React from 'react';
import { createClient, createAdminClient, getAuthenticatedUser } from '@/lib/supabase/server';
import { getTripById } from '@/features/trips/trips-service';
import { notFound, redirect } from 'next/navigation';
import { ActiveTripTracker } from '@/components/trips/ActiveTripTracker';

interface TripLayoutProps {
  children: React.ReactNode;
  params: Promise<{ tripId: string }>;
}

export default async function TripLayout({ children, params }: TripLayoutProps) {
  const { tripId } = await params;
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect('/login');
  }

  const supabase = await createClient();

  let trip = null;
  try {
    const adminClient = createAdminClient();
    const client = adminClient || supabase;
    trip = await getTripById(client, tripId, user.id);
  } catch {
    // Database table might not be seeded in mock/dev environment
  }

  if (!trip) {
    // Safe isolation check: if trip doesn't belong to user or doesn't exist, return safe 404
    notFound();
  }

  return (
    <div className="space-y-6">
      <ActiveTripTracker tripId={tripId} />
      {children}
    </div>
  );
}
