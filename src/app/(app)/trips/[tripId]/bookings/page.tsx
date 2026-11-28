'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FormActions } from '@/components/ui/FormActions';
import { Input } from '@/components/ui/Input';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Plus, FileText } from 'lucide-react';
import { PdfViewerModal } from '@/components/ui/PdfViewerModal';
import { TripModuleHeader } from '@/components/layout/TripModuleHeader';
import { TripCardStack, TripModulePage } from '@/components/layout/TripModuleLayout';
import { createClient } from '@/lib/supabase/client';

export default function BookingsPage() {
  const params = useParams();
  const tripId = (params?.tripId as string) || '';

  const [loading, setLoading] = React.useState(true);
  const [userId, setUserId] = React.useState<string | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [bookings, setBookings] = React.useState<any[]>([]);
  const [showModal, setShowModal] = React.useState(false);
  const [title, setTitle] = React.useState('Korean Air Flight KE672');
  const [type, setType] = React.useState('flight');

  const [viewingDoc, setViewingDoc] = React.useState<{ id: string; name: string } | null>(null);

  const fetchBookings = React.useCallback(async () => {
    if (!tripId) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/v1/trips/${tripId}/bookings`);
      if (res.ok) {
        const json = await res.json();
        setBookings(json.data || []);
      }
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  React.useEffect(() => {
    async function loadUser() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          setUserId(user.id);
        }
      } catch {
        // Ignore
      }
    }
    loadUser();
  }, []);

  React.useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tripId) return;
    try {
      const res = await fetch(`/api/v1/trips/${tripId}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, type, payment_status: 'prepaid', confirmation_status: 'confirmed' }),
      });

      if (res.ok) {
        setShowModal(false);
        fetchBookings();
      }
    } catch {
      // Ignore
    }
  };

  return (
    <TripModulePage>
      <TripModuleHeader
        title="Trip Bookings"
        subtitle="Manage your reservations and tickets"
        icon="/illustrations/features/feature-bookings.svg"
        backHref={`/trips/${tripId}/overview`}
        backLabel="Back to trip overview"
        actions={
          <Button size="sm" onClick={() => setShowModal(true)} leadingIcon={<Plus size={16} />}>
            Add booking
          </Button>
        }
      />

      {loading ? (
        <LoadingSpinner label="Loading bookings..." />
      ) : bookings.length === 0 ? (
        <Card variant="glass" className="text-center py-8 px-4 space-y-3">
          <Image src="/illustrations/states/empty-bookings.png" alt="No bookings" width={140} height={140} className="mx-auto w-36 h-36 object-contain" />
          <h2 className="text-xs font-bold text-ink">Get your travel tickets ready!</h2>
          <Button size="sm" onClick={() => setShowModal(true)} leadingIcon={<Plus size={16} />}>
            Add booking
          </Button>
        </Card>
      ) : (
        <TripCardStack>
          {bookings.map((b) => (
            <Card key={b.id} variant="surface" className="p-4 flex justify-between items-center gap-3">
              <div>
                <h3 className="font-bold text-xs text-ink">{b.title}</h3>
                <span className="text-[9px] text-primary uppercase bg-lilac/40 px-1.5 py-0.5 rounded-full">{b.type}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setViewingDoc({ id: b.id, name: b.title })}
                  leadingIcon={<FileText size={16} />}
                >
                  View PDF
                </Button>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{b.payment_status}</span>
              </div>
            </Card>
          ))}
        </TripCardStack>
      )}

      {/* In-App PDF Viewer Modal */}
      {viewingDoc && (
        <PdfViewerModal
          documentId={viewingDoc.id}
          ownerId={userId || ''}
          filename={`${viewingDoc.name}.pdf`}
          onClose={() => setViewingDoc(null)}
        />
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-ink/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-sm max-h-[90vh] overflow-y-auto bg-surface rounded-2xl p-4 border border-lilac shadow-2xl space-y-3">
            <h2 className="text-sm font-extrabold text-ink">Add Booking</h2>
            <form onSubmit={handleCreateBooking} className="space-y-3">
              <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} required className="text-xs" />
              <FormActions>
                <Button type="button" variant="ghost" size="sm" onClick={() => setShowModal(false)}>Cancel</Button>
                <Button type="submit" size="sm">Save booking</Button>
              </FormActions>
            </form>
          </div>
        </div>
      )}
    </TripModulePage>
  );
}


