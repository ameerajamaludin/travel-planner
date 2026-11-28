import React from 'react';
import { createClient, getAuthenticatedUser } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { AppHeader } from '@/components/layout/AppHeader';
import { DesktopSidebar } from '@/components/layout/DesktopSidebar';
import { AppBottomNavigation } from '@/components/layout/AppBottomNavigation';
import { ServiceWorkerRegister } from '@/components/ui/ServiceWorkerRegister';
import { getTrips } from '@/features/trips/trips-service';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect('/login');
  }

  const supabase = await createClient();
  let trips: Array<{ id: string; name: string }> = [];
  try {
    const fetchedTrips = await getTrips(supabase, user.id);
    trips = fetchedTrips.map((t) => ({ id: t.id, name: t.name }));
  } catch {
    // Graceful fallback if database migrations not yet applied in local dev environment
  }

  return (
    <div className="flex min-h-screen min-w-0 bg-canvas text-ink">
      <ServiceWorkerRegister />
      <DesktopSidebar />
      <div className="flex min-w-0 flex-1 flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] min-[712px]:pb-0">
        <AppHeader trips={trips} />
        <main className="mx-auto w-full min-w-0 max-w-5xl flex-1 space-y-4 overflow-x-clip px-[var(--trip-page-gutter)] py-4 min-[712px]:space-y-6 min-[712px]:p-6 min-[1024px]:p-8">{children}</main>
        <AppBottomNavigation />
      </div>
    </div>
  );
}

