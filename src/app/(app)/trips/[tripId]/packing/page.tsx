'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FormActions } from '@/components/ui/FormActions';
import { Input } from '@/components/ui/Input';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Plus, CheckSquare, Square } from 'lucide-react';
import { calculatePackingProgress } from '@/features/packing/packing-service';
import { OfflineReadOnlyBanner } from '@/components/ui/OfflineReadOnlyBanner';
import { TripModuleHeader } from '@/components/layout/TripModuleHeader';
import { TripCardStack, TripModulePage } from '@/components/layout/TripModuleLayout';
import { useOnlineStatus } from '@/lib/offline/use-online-status';

export default function PackingPage() {
  const isOnline = useOnlineStatus();
  const params = useParams();
  const tripId = (params?.tripId as string) || '';

  const [loading, setLoading] = React.useState(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [items, setItems] = React.useState<any[]>([]);
  const [showModal, setShowModal] = React.useState(false);
  const [title, setTitle] = React.useState('Thermal Winter Gloves');

  const fetchPacking = React.useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/v1/trips/${tripId}/packing/items`);
      if (res.ok) {
        const json = await res.json();
        setItems(json.data || []);
      }
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  React.useEffect(() => {
    fetchPacking();
  }, [fetchPacking]);

  const progress = calculatePackingProgress(items);

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOnline) return;
    try {
      const res = await fetch(`/api/v1/trips/${tripId}/packing/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category_id: crypto.randomUUID(), title, quantity: 1, priority: 'medium' }),
      });
      if (res.ok) {
        setShowModal(false);
        fetchPacking();
      }
    } catch {
      // Ignore
    }
  };

  const toggleItem = (id: string) => {
    if (!isOnline) return; // Read-only offline
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, packed: !i.packed } : i))
    );
  };

  return (
    <TripModulePage>
      <OfflineReadOnlyBanner />

      <TripModuleHeader
        title="Packing Checklist"
        subtitle="Ready, set, pack!"
        icon="/illustrations/features/feature-packing.svg"
        backHref={`/trips/${tripId}/overview`}
        backLabel="Back to trip overview"
        actions={
          <Button size="sm" onClick={() => setShowModal(true)} disabled={!isOnline} leadingIcon={<Plus size={16} />}>
            Add item
          </Button>
        }
      />

      {/* Progress Bar */}
      <Card variant="surface" className="p-4 space-y-1.5">
        <div className="flex justify-between text-xs font-bold text-ink">
          <span>Packing Progress</span>
          <span>{progress.percentage}% ({progress.packedCount}/{progress.total})</span>
        </div>
        <div className="w-full bg-lilac/40 h-2.5 rounded-full overflow-hidden">
          <div className="bg-primary h-full transition-all duration-300" style={{ width: `${progress.percentage}%` }} />
        </div>
      </Card>

      {loading ? (
        <LoadingSpinner label="Loading checklist..." />
      ) : items.length === 0 ? (
        <Card variant="glass" className="text-center py-8 px-4 space-y-3">
          <Image src="/illustrations/states/empty-packing.png" alt="Empty packing" width={140} height={140} className="mx-auto w-36 h-36 object-contain" />
          <h2 className="text-xs font-bold text-ink">Ready, set, pack!</h2>
          <Button size="sm" onClick={() => setShowModal(true)} disabled={!isOnline} leadingIcon={<Plus size={16} />}>
            Add packing item
          </Button>
        </Card>
      ) : (
        <TripCardStack>
          {items.map((i) => (
            <Card
              key={i.id}
              variant="surface"
              className={`p-4 flex items-center justify-between gap-3 transition-all ${isOnline ? 'cursor-pointer hover:border-primary' : 'opacity-80 cursor-not-allowed'}`}
              onClick={() => toggleItem(i.id)}
            >
              <div className="flex items-center space-x-2.5">
                {i.packed ? <CheckSquare size={18} className="text-primary" /> : <Square size={18} className="text-ink/40" />}
                <span className={`text-xs font-medium ${i.packed ? 'line-through text-ink/40' : 'text-ink'}`}>
                  {i.title}
                </span>
              </div>
              <span className="text-[10px] uppercase font-bold text-primary bg-lilac/30 px-2 py-0.5 rounded-full">
                {i.priority}
              </span>
            </Card>
          ))}
        </TripCardStack>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-ink/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-sm max-h-[90vh] overflow-y-auto bg-surface rounded-2xl p-4 border border-lilac shadow-2xl space-y-3">
            <h2 className="text-sm font-extrabold text-ink">Add Packing Item</h2>
            <form onSubmit={handleCreateItem} className="space-y-3">
              <Input label="Item Title" value={title} onChange={(e) => setTitle(e.target.value)} required className="text-xs" />
              <FormActions>
                <Button type="button" variant="ghost" size="sm" onClick={() => setShowModal(false)}>Cancel</Button>
                <Button type="submit" size="sm" disabled={!isOnline}>Save item</Button>
              </FormActions>
            </form>
          </div>
        </div>
      )}
    </TripModulePage>
  );
}

