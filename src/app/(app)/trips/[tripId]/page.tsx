import { redirect } from 'next/navigation';

interface TripIndexPageProps {
  params: Promise<{ tripId: string }>;
}

export default async function TripIndexPage({ params }: TripIndexPageProps) {
  const { tripId } = await params;
  redirect(`/trips/${tripId}/overview`);
}
