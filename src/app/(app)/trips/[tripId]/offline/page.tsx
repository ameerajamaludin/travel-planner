'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ShieldCheck, RefreshCw, Trash2, FileText, Plus, Plane, Building, Ticket, CreditCard, Download, Check, MoreVertical, Eye, Edit2, Tag, RotateCw, AlertCircle } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { APP_NAME } from '@/lib/constants/branding';
import { offlineCacheDB, type CachedBookingDocument } from '@/lib/offline/dexie-cache-db';
import { createClient } from '@/lib/supabase/client';
import { autoCacheTripData } from '@/lib/offline/automatic-cacher';
import { generatePrintHtml } from '@/lib/pdf/pdf-generator';
import { DocumentCard } from '@/components/ui/DocumentCard';
import { DocumentInlineUploadForm } from '@/components/ui/DocumentInlineUploadForm';
import { DocumentActionModal, type ActionModalView } from '@/components/ui/DocumentActionModal';
import { DropdownMenu, type DropdownMenuItem } from '@/components/ui/DropdownMenu';
import { MAX_TRIP_STORAGE_BYTES, MAX_TRIP_STORAGE_MB } from '@/lib/constants/storage';
import { TripModuleHeader } from '@/components/layout/TripModuleHeader';
import { TripCardStack, TripModulePage } from '@/components/layout/TripModuleLayout';

type CategoryTab = 'All' | 'Flights' | 'Accommodation' | 'Bookings' | 'Pass';

const CATEGORY_TABS: { id: CategoryTab; label: string; icon?: React.ElementType; title?: string; desc?: string }[] = [
  { id: 'All', label: 'All' },
  {
    id: 'Flights',
    label: 'Flights',
    icon: Plane,
    title: 'No flight documents yet',
    desc: "Add your flight tickets and confirmations so they're always within reach.",
  },
  {
    id: 'Accommodation',
    label: 'Accommodation',
    icon: Building,
    title: 'No accommodation documents yet',
    desc: "Add your hotel reservations and stay confirmations so they're always within reach.",
  },
  {
    id: 'Bookings',
    label: 'Bookings',
    icon: Ticket,
    title: 'No booking documents yet',
    desc: "Add your tour tickets, train passes, and event bookings so they're always within reach.",
  },
  {
    id: 'Pass',
    label: 'Pass',
    icon: CreditCard,
    title: 'No pass documents yet',
    desc: "Add your travel passes, visa approvals, and IDs so they're always within reach.",
  },
];

function getDocCategoryTag(filename: string): 'Flights' | 'Accommodation' | 'Bookings' | 'Pass' {
  const name = filename.toLowerCase();
  if (name.includes('flight') || name.includes('air') || name.includes('plane') || name.includes('airline')) return 'Flights';
  if (name.includes('hotel') || name.includes('stay') || name.includes('resort') || name.includes('accommodation') || name.includes('airbnb')) return 'Accommodation';
  if (name.includes('pass') || name.includes('visa') || name.includes('card') || name.includes('entry') || name.includes('seoul')) return 'Pass';
  return 'Bookings';
}

function formatGeneratedDate(isoString?: string): string {
  if (!isoString) return 'Recently';
  try {
    const d = new Date(isoString);
    const dateStr = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    const timeStr = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    return `${dateStr}, ${timeStr}`;
  } catch {
    return 'Recently';
  }
}

function computeItineraryHash(acts: any[], daysList: any[]): string {
  const sortedActs = [...(acts || [])].sort((a, b) => (a.id || '').localeCompare(b.id || ''));
  const sortedDays = [...(daysList || [])].sort((a, b) => (a.id || '').localeCompare(b.id || ''));

  return JSON.stringify({
    count: sortedActs.length,
    acts: sortedActs.map((a) => [
      a.id,
      a.day_id || a.dayId,
      a.title,
      a.name_ko || a.nameKo,
      a.start_local || a.startLocal,
      a.end_local || a.endLocal,
      a.address || a.place,
      a.transport_notes || a.transportNotes,
      a.notes,
      a.sort_order ?? a.sortOrder ?? 0,
      a.updated_at || a.updatedAt,
    ]),
    daysCount: sortedDays.length,
    days: sortedDays.map((d) => [
      d.id,
      d.local_date || d.localDate,
      d.title,
      d.notes,
      d.updated_at || d.updatedAt,
    ]),
  });
}

function formatBytes(bytes?: number): string {
  if (!bytes || bytes === 0) return '240 KB';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function filterDocsByCategory(docs: CachedBookingDocument[], category: CategoryTab): CachedBookingDocument[] {
  if (category === 'All') return docs;
  return docs.filter((d) => getDocCategoryTag(d.filename) === category);
}

export default function OfflineCenterPage() {
  const params = useParams();
  const tripId = (params?.tripId as string) || '';

  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<CategoryTab>('All');
  const [isGeneratingPdf, setIsGeneratingPdf] = React.useState(false);
  const [pdfError, setPdfError] = React.useState<string | null>(null);
  const [isInlineUploadOpen, setIsInlineUploadOpen] = React.useState(false);
  const [openMenuDocId, setOpenMenuDocId] = React.useState<string | null>(null);
  const [selectedActionDoc, setSelectedActionDoc] = React.useState<CachedBookingDocument | null>(null);
  const [actionModalView, setActionModalView] = React.useState<ActionModalView>('rename');
  const itineraryMenuTriggerRef = React.useRef<HTMLButtonElement>(null);

  const isOnline = typeof window !== 'undefined' ? navigator.onLine : true;

  // Live query from local IndexedDB cache
  const syncMeta = useLiveQuery(() => {
    if (!tripId) return undefined;
    return offlineCacheDB.cacheSyncMetadata.where('tripId').equals(tripId).first();
  }, [tripId]);

  const cachedDocs = useLiveQuery(async () => {
    if (!tripId) return [];
    try {
      const docsCamel = await offlineCacheDB.cachedDocuments.where('tripId').equals(tripId).toArray();
      const docsSnake = await offlineCacheDB.cachedDocuments.where('trip_id').equals(tripId).toArray().catch(() => []);
      const docMap = new Map<string, CachedBookingDocument>();
      [...docsCamel, ...docsSnake].forEach((d) => docMap.set(d.id, d));
      return Array.from(docMap.values());
    } catch {
      return [];
    }
  }, [tripId]);

  const hasActivities = useLiveQuery(async () => {
    if (!tripId) return false;
    try {
      const count = await offlineCacheDB.cachedItineraryActivities
        .where('tripId')
        .equals(tripId)
        .or('trip_id')
        .equals(tripId)
        .count();
      return count > 0;
    } catch {
      return false;
    }
  }, [tripId]);

  React.useEffect(() => {
    setLoading(false);
  }, []);

  const handleRefreshCache = async () => {
    try {
      setRefreshing(true);
      if (typeof window !== 'undefined' && navigator.onLine && tripId) {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await autoCacheTripData(supabase, tripId, user.id, { force: true });
        }
      }
    } catch {
      // Ignore
    } finally {
      setRefreshing(false);
    }
  };

  const handleClearCache = async () => {
    try {
      await offlineCacheDB.transaction('rw', offlineCacheDB.tables, async () => {
        await offlineCacheDB.cachedDocuments.where('tripId').equals(tripId).delete();
        await offlineCacheDB.cacheSyncMetadata.where('tripId').equals(tripId).delete();
      });
    } catch {
      // Ignore
    }
  };

  const cachedActivities = useLiveQuery(() => {
    if (!tripId) return [];
    return offlineCacheDB.cachedItineraryActivities
      .where('tripId')
      .equals(tripId)
      .or('trip_id')
      .equals(tripId)
      .toArray();
  }, [tripId]);

  const cachedDays = useLiveQuery(() => {
    if (!tripId) return [];
    return offlineCacheDB.cachedItineraryDays
      .where('tripId')
      .equals(tripId)
      .or('trip_id')
      .equals(tripId)
      .toArray();
  }, [tripId]);

  const docs = cachedDocs || [];

  // Robust identification of actual generated itinerary PDF
  const itineraryDoc = docs.find(
    (doc) =>
      doc.id === `itinerary-${tripId}` ||
      doc.filename.toLowerCase().includes('itinerary') ||
      doc.objectPath?.includes('itinerary/')
  );

  const isItineraryOutdated = React.useMemo(() => {
    if (!itineraryDoc || !cachedActivities || cachedActivities.length === 0) return false;
    const currentHash = computeItineraryHash(cachedActivities, cachedDays || []);
    if (!itineraryDoc.contentHash) {
      const maxTime = cachedActivities.reduce((max, a) => {
        const t = a.updated_at || a.created_at || '';
        return t > max ? t : max;
      }, '');
      return Boolean(maxTime && itineraryDoc.cachedAt && maxTime > itineraryDoc.cachedAt);
    }
    return itineraryDoc.contentHash !== currentHash;
  }, [itineraryDoc, cachedActivities, cachedDays]);

  // Safe auto-purge of system-generated itinerary PDF ONLY if activities are confirmed 0 in both Dexie & Supabase
  React.useEffect(() => {
    if (!tripId || typeof window === 'undefined') return;

    const verifyAndPurgeIfEmpty = async () => {
      // Do NOT purge on initial loading turn before cachedActivities query resolves!
      if (cachedActivities === undefined) return;

      if (cachedActivities.length === 0 && itineraryDoc) {
        // Double-check online Supabase database before purging
        if (navigator.onLine) {
          try {
            const supabase = createClient();
            const { data } = await supabase.from('itinerary_activities').select('id').eq('trip_id', tripId);
            if (data && data.length > 0) {
              // Activities exist in cloud! Do not purge system PDF.
              return;
            }
          } catch {
            return;
          }
        }

        // Confirmed 0 activities across both local & cloud -> safe to purge system PDF
        try {
          await offlineCacheDB.cachedDocuments.delete(itineraryDoc.id);
          if (navigator.onLine) {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
              if (itineraryDoc.objectPath) {
                await supabase.storage.from('booking-documents').remove([itineraryDoc.objectPath]);
              }
              await supabase.from('booking_documents').delete().eq('id', itineraryDoc.id).eq('owner_id', user.id);
            }
          }
        } catch {
          // Ignore
        }
      }
    };

    verifyAndPurgeIfEmpty();
  }, [tripId, cachedActivities, itineraryDoc]);

  const handleGenerateItineraryPdf = async () => {
    if (isGeneratingPdf) return;
    if (!isOnline) {
      setPdfError('Internet connection required to generate or update PDF.');
      return;
    }
    setIsGeneratingPdf(true);
    setPdfError(null);

    try {
      let tripName = 'Korea Trip';
      let startDate: string | null = null;
      let endDate: string | null = null;
      let ownerId = 'local-user';

      try {
        const cachedTrip = await offlineCacheDB.cachedTrips.get(tripId);
        if (cachedTrip) {
          tripName = cachedTrip.name || 'Korea Trip';
          startDate = cachedTrip.startDate;
          endDate = cachedTrip.endDate;
          ownerId = cachedTrip.ownerId || 'local-user';
        }
      } catch {}

      // Retrieve actual itinerary days & activities for current trip
      const days = await offlineCacheDB.cachedItineraryDays
        .where('tripId')
        .equals(tripId)
        .or('trip_id')
        .equals(tripId)
        .toArray();

      let activities = await offlineCacheDB.cachedItineraryActivities
        .where('tripId')
        .equals(tripId)
        .or('trip_id')
        .equals(tripId)
        .toArray();

      // If empty locally and online, attempt fetching directly from Supabase
      if (activities.length === 0 && typeof window !== 'undefined' && navigator.onLine) {
        try {
          const supabase = createClient();
          const { data } = await supabase.from('itinerary_activities').select('*').eq('trip_id', tripId);
          if (data && data.length > 0) {
            activities = data;
            await offlineCacheDB.cachedItineraryActivities.bulkPut(data);
          }
        } catch {}
      }

      // Prevent generation when itinerary has no activities
      if (activities.length === 0) {
        setPdfError('Cannot generate PDF: your itinerary has no scheduled activities yet.');
        return;
      }

      const sortedDays = days.sort((a, b) =>
        (a.local_date || a.localDate || '').localeCompare(b.local_date || b.localDate || '')
      );

      const itineraryDays = sortedDays.map((d) => {
        const dayActs = activities
          .filter((a) => a.day_id === d.id)
          .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
          .map((a) => ({
            title: a.title,
            nameKo: a.name_ko || (a as any).nameKo || null,
            startTime: a.start_local || (a as any).startLocal || null,
            endTime: a.end_local || (a as any).endLocal || null,
            place: a.address || (a as any).place || null,
            transport: a.transport_notes || (a as any).transportNotes || null,
            notes: a.notes || null,
            category: a.category || null,
          }));
        return {
          date: d.local_date || d.localDate || 'Day',
          title: d.title || undefined,
          activities: dayActs,
        };
      });

      if (itineraryDays.length === 0 && activities.length > 0) {
        itineraryDays.push({
          date: 'Itinerary Schedule',
          title: 'Planned Activities',
          activities: activities.map((a) => ({
            title: a.title,
            nameKo: a.name_ko || (a as any).nameKo || null,
            startTime: a.start_local || (a as any).startLocal || null,
            endTime: a.end_local || (a as any).endLocal || null,
            place: a.address || (a as any).place || null,
            transport: a.transport_notes || (a as any).transportNotes || null,
            notes: a.notes || null,
            category: a.category || null,
          })),
        });
      }

      // Generate print HTML & Blob
      const html = generatePrintHtml({
        tripName,
        startDate,
        endDate,
        itineraryDays,
        generatedAt: new Date().toLocaleString(),
      });

      const pdfBlob = new Blob([html], { type: 'application/pdf' });
      const docId = itineraryDoc?.id || `itinerary-${tripId}`;
      const filename = `${tripName} – Itinerary.pdf`;
      const currentContentHash = computeItineraryHash(activities, days);

      // Validate cumulative storage limit (20 MB)
      const otherDocsSize = docs.reduce((acc, d) => (d.id === docId ? acc : acc + (d.sizeBytes || 0)), 0);
      if (otherDocsSize + pdfBlob.size > MAX_TRIP_STORAGE_BYTES) {
        setPdfError(`Trip ${MAX_TRIP_STORAGE_MB} MB storage limit exceeded. Please delete some files before generating PDF.`);
        return;
      }

      // Persist to local IndexedDB (enforcing 1 generated itinerary PDF per trip)
      const docRecord: CachedBookingDocument = {
        id: docId,
        tripId,
        ownerId,
        bookingId: null,
        filename,
        objectPath: `itinerary/${docId}.pdf`,
        sizeBytes: pdfBlob.size,
        mime: 'application/pdf',
        blob: pdfBlob,
        cachedAt: new Date().toISOString(),
        contentHash: currentContentHash,
      };

      // Re-verify activities still exist before persisting to prevent restoring deleted PDFs
      const latestCount = await offlineCacheDB.cachedItineraryActivities
        .where('tripId')
        .equals(tripId)
        .or('trip_id')
        .equals(tripId)
        .count();

      if (latestCount === 0) {
        return;
      }
      await offlineCacheDB.cachedDocuments.put(docRecord);

      // If connected online, upload to Supabase Storage & sync document metadata
      if (typeof window !== 'undefined' && navigator.onLine) {
        try {
          const supabase = createClient();
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const storagePath = `${user.id}/${tripId}/itinerary-pdf.pdf`;
            await supabase.storage.from('booking-documents').upload(storagePath, pdfBlob, { upsert: true });

            await supabase.from('booking_documents').upsert({
              id: docId,
              trip_id: tripId,
              owner_id: user.id,
              filename,
              object_path: storagePath,
              size_bytes: pdfBlob.size,
              mime: 'application/pdf',
              content_hash: currentContentHash,
              updated_at: new Date().toISOString(),
            });
          }
        } catch {}
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to generate itinerary PDF';
      setPdfError(msg);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleViewDocument = async (docId: string) => {
    try {
      const doc = await offlineCacheDB.cachedDocuments.get(docId);
      if (doc?.blob) {
        const url = URL.createObjectURL(doc.blob);
        window.open(url, '_blank');
      } else {
        window.open(`/api/v1/trips/${tripId}/documents/${docId}/download`, '_blank');
      }
    } catch {
      window.open(`/api/v1/trips/${tripId}/documents/${docId}/download`, '_blank');
    }
  };

  const getDropdownItemsForDoc = (doc: CachedBookingDocument): DropdownMenuItem[] => [
    {
      id: 'view',
      label: 'View file',
      icon: <Eye size={14} />,
      onClick: () => handleViewDocument(doc.id),
    },
    {
      id: 'rename',
      label: 'Rename',
      icon: <Edit2 size={14} />,
      disabled: !isOnline,
      disabledTooltip: 'Internet connection required to modify documents',
      onClick: () => {
        setSelectedActionDoc(doc);
        setActionModalView('rename');
      },
    },
    {
      id: 'category',
      label: 'Change category',
      icon: <Tag size={14} />,
      disabled: !isOnline,
      disabledTooltip: 'Internet connection required to modify documents',
      onClick: () => {
        setSelectedActionDoc(doc);
        setActionModalView('category');
      },
    },
    {
      id: 'replace',
      label: 'Replace file',
      icon: <RefreshCw size={14} />,
      disabled: !isOnline,
      disabledTooltip: 'Internet connection required to modify documents',
      onClick: () => {
        setSelectedActionDoc(doc);
        setActionModalView('replace');
      },
    },
    {
      id: 'delete',
      label: 'Delete',
      icon: <Trash2 size={14} />,
      variant: 'danger',
      disabled: !isOnline,
      disabledTooltip: 'Internet connection required to modify documents',
      onClick: () => {
        setSelectedActionDoc(doc);
        setActionModalView('delete');
      },
    },
  ];

  // Separate non-itinerary travel documents so there are no duplicates when pinned
  const travelDocs = docs.filter((doc) => doc.id !== itineraryDoc?.id);
  const filteredDocs = filterDocsByCategory(travelDocs, activeTab);
  const activeTabConfig = CATEGORY_TABS.find((t) => t.id === activeTab);

  const totalBytes = docs.reduce((acc, d) => acc + (d.sizeBytes || 0), 0);
  const totalSizeMB = totalBytes > 0 ? (totalBytes / (1024 * 1024)).toFixed(1) : '0.0';
  const isStorageOverLimit = totalBytes > MAX_TRIP_STORAGE_BYTES;

  return (
    <TripModulePage>
      <TripModuleHeader
        title="Offline"
        subtitle="Your essential travel documents, ready anytime — even without internet."
        icon="/illustrations/features/feature-offline.svg"
        backHref={`/trips/${tripId}/overview`}
        backLabel="Back to trip overview"
      />

      {loading ? (
        <LoadingSpinner label="Checking local offline cache status..." />
      ) : (
        <TripCardStack className="space-y-4">
          {/* Storage Summary & Action Toolbar */}
          <div className="space-y-3 sm:space-y-0 sm:flex sm:items-center sm:justify-between p-3.5 bg-frosted/60 rounded-2xl border border-lilac/40">
            {/* Storage Summary Text */}
            <div className="space-y-0.5">
              <div className="flex items-center space-x-1.5 text-xs font-bold text-emerald-700">
                <Check size={14} className="text-emerald-600" />
                <span>All files available offline</span>
              </div>
              <p className="text-xs font-medium text-ink/70">
                {docs.length} files · {totalSizeMB} MB / {MAX_TRIP_STORAGE_MB} MB
              </p>
            </div>

            {/* Storage Over Limit Banner */}
            {isStorageOverLimit && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs font-semibold text-amber-900 leading-relaxed">
                Storage limit of {MAX_TRIP_STORAGE_MB} MB exceeded ({totalSizeMB} MB used). Please delete some files before uploading or generating new documents.
              </div>
            )}

            {/* Error Notification Banner if generation fails */}
            {pdfError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-700">
                {pdfError}
              </div>
            )}

            {/* Action Buttons Toolbar (8px gap) */}
            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2">
              {activeTab === 'All' && Boolean(hasActivities) && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!isOnline}
                  title={!isOnline ? 'Internet connection required to generate or update PDF' : undefined}
                  isLoading={isGeneratingPdf}
                  loadingLabel="Generating PDF..."
                  onClick={handleGenerateItineraryPdf}
                  leadingIcon={<Download size={14} className="text-primary" />}
                  className="w-full sm:w-auto"
                >
                  {itineraryDoc ? 'Regenerate Itinerary PDF' : 'Generate Itinerary PDF'}
                </Button>
              )}
              <Button
                size="sm"
                disabled={isStorageOverLimit}
                title={isStorageOverLimit ? `Trip ${MAX_TRIP_STORAGE_MB} MB storage limit exceeded` : undefined}
                onClick={() => setIsInlineUploadOpen(true)}
                leadingIcon={<Plus size={16} />}
                className={`w-full sm:w-auto ${activeTab !== 'All' ? 'col-span-2 sm:col-span-1' : ''}`}
              >
                Upload File
              </Button>
            </div>
          </div>

          {/* Category Tabs Bar */}
          <div className="flex items-center space-x-1.5 p-1 bg-lilac/30 rounded-2xl overflow-x-auto no-scrollbar">
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                    isActive
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-ink/70 hover:text-ink hover:bg-surface/50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Pinned Itinerary Section (Only displayed when hasActivities === true AND an actual itinerary PDF exists) */}
          {activeTab === 'All' && Boolean(hasActivities) && itineraryDoc && (
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold text-ink tracking-wide uppercase flex items-center space-x-1.5">
                <span>📌</span>
                <span>Itinerary</span>
              </h3>
              {isItineraryOutdated ? (
                <Card variant="surface" className="p-4 rounded-2xl border-lilac/60 space-y-3 relative">
                  {/* Top details row */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-xl bg-frosted flex items-center justify-center text-primary flex-shrink-0 border border-lilac/40 mt-0.5">
                        <FileText size={20} />
                      </div>
                      <div className="min-w-0 space-y-0.5 flex-1">
                        <h4 className="text-xs sm:text-sm font-bold text-ink truncate" title={itineraryDoc.filename}>
                          {itineraryDoc.filename}
                        </h4>
                        <p className="text-[11px] font-medium text-ink/60 truncate">
                          {itineraryDoc.mime?.split('/')[1]?.toUpperCase() || 'PDF'} · {formatBytes(itineraryDoc.sizeBytes)} · Last generated {formatGeneratedDate(itineraryDoc.cachedAt)}
                        </p>
                        <p className="text-[11px] font-bold text-emerald-700 flex items-center space-x-1">
                          <Check size={12} className="text-emerald-600" />
                          <span>Available offline</span>
                        </p>
                        <div className="flex items-center space-x-1.5 text-xs font-bold text-amber-700 pt-0.5">
                          <RotateCw size={13} className="text-amber-600 flex-shrink-0" />
                          <span>Update available</span>
                        </div>
                      </div>
                    </div>

                    {/* Three-dot menu button */}
                    <div className="relative flex-shrink-0 ml-2" onClick={(e) => e.stopPropagation()}>
                      <Button
                        ref={itineraryMenuTriggerRef}
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuDocId((prev) => (prev === itineraryDoc.id ? null : itineraryDoc.id));
                        }}
                        aria-label={`Options for ${itineraryDoc.filename}`}
                        className="p-2 text-ink/60 hover:text-ink"
                      >
                        <MoreVertical size={16} />
                      </Button>
                      <DropdownMenu
                        isOpen={openMenuDocId === itineraryDoc.id}
                        onClose={() => setOpenMenuDocId(null)}
                        items={getDropdownItemsForDoc(itineraryDoc)}
                        triggerRef={itineraryMenuTriggerRef}
                      />
                    </div>
                  </div>

                  {/* Amber Alert Banner */}
                  <div className="p-3 bg-amber-50/90 border border-amber-200/80 rounded-xl text-xs font-medium text-amber-900 leading-relaxed">
                    Your itinerary has changed. Regenerate the PDF to include your latest activities.
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleViewDocument(itineraryDoc.id)}
                      className="w-full"
                    >
                      View existing PDF
                    </Button>
                    <Button
                      size="sm"
                      isLoading={isGeneratingPdf}
                      loadingLabel="Regenerating..."
                      onClick={handleGenerateItineraryPdf}
                      className="w-full"
                    >
                      Regenerate PDF
                    </Button>
                  </div>
                </Card>
              ) : (
                <DocumentCard
                  id={itineraryDoc.id}
                  filename={itineraryDoc.filename}
                  fileSize={itineraryDoc.sizeBytes}
                  mimeType={itineraryDoc.mime}
                  isAvailableOffline={true}
                  onView={handleViewDocument}
                  isMenuOpen={openMenuDocId === itineraryDoc.id}
                  onToggleMenu={() =>
                    setOpenMenuDocId((prev) => (prev === itineraryDoc.id ? null : itineraryDoc.id))
                  }
                  onCloseMenu={() => setOpenMenuDocId(null)}
                  menuItems={getDropdownItemsForDoc(itineraryDoc)}
                />
              )}
            </div>
          )}

          {/* Travel Documents Section or Inline Form / Category Empty State */}
          {filteredDocs.length > 0 ? (
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold text-ink tracking-wide uppercase">
                Travel documents ({filteredDocs.length})
              </h3>
              <div className="space-y-3">
                {filteredDocs.map((doc) => {
                  const tag = getDocCategoryTag(doc.filename);
                  return (
                    <DocumentCard
                      key={doc.id}
                      id={doc.id}
                      filename={doc.filename}
                      category={tag}
                      fileSize={doc.sizeBytes}
                      mimeType={doc.mime}
                      isAvailableOffline={true}
                      onView={handleViewDocument}
                      isMenuOpen={openMenuDocId === doc.id}
                      onToggleMenu={() =>
                        setOpenMenuDocId((prev) => (prev === doc.id ? null : doc.id))
                      }
                      onCloseMenu={() => setOpenMenuDocId(null)}
                      menuItems={getDropdownItemsForDoc(doc)}
                    />
                  );
                })}
              </div>

              {/* Inline Upload Form (displayed below document cards when documents exist) */}
              {isInlineUploadOpen && (
                <DocumentInlineUploadForm
                  tripId={tripId}
                  defaultCategory={activeTab}
                  currentTripStorageBytes={totalBytes}
                  onCancel={() => setIsInlineUploadOpen(false)}
                  onUploadSuccess={() => setIsInlineUploadOpen(false)}
                />
              )}
            </div>
          ) : isInlineUploadOpen ? (
            /* Inline Upload Form replacing empty state when form is triggered */
            <DocumentInlineUploadForm
              tripId={tripId}
              defaultCategory={activeTab}
              currentTripStorageBytes={totalBytes}
              onCancel={() => setIsInlineUploadOpen(false)}
              onUploadSuccess={() => setIsInlineUploadOpen(false)}
            />
          ) : activeTab === 'All' ? (
            /* Empty State — All */
            <Card variant="surface" className="p-6 text-center space-y-4 rounded-2xl border-lilac">
              <div className="relative mx-auto w-32 h-32">
                <Image
                  src="/mascots/dubu/dubu-happy.png"
                  alt="Dubu travel documents"
                  width={140}
                  height={140}
                  className="mx-auto w-32 h-32 object-contain"
                />
              </div>
              <div className="space-y-1.5 max-w-sm mx-auto">
                <h3 className="text-base font-extrabold text-ink">Let's get travel-ready!</h3>
                <p className="text-xs font-semibold text-ink/80">Dubu is ready to keep your travel essentials safe.</p>
                <p className="text-xs text-ink/60">
                  Upload your tickets, bookings and passes, or generate your itinerary for offline access.
                </p>
              </div>
              <div className="flex flex-col items-center justify-center gap-2 pt-2 sm:flex-row">
                <Button size="sm" onClick={() => setIsInlineUploadOpen(true)} leadingIcon={<Plus size={16} />}>
                  Upload your first file
                </Button>
                {Boolean(hasActivities) && (
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={!isOnline}
                    title={!isOnline ? 'Internet connection required to generate or update PDF' : undefined}
                    isLoading={isGeneratingPdf}
                    loadingLabel="Generating PDF..."
                    onClick={handleGenerateItineraryPdf}
                    leadingIcon={<Download size={14} className="text-primary" />}
                  >
                    {itineraryDoc ? 'Regenerate Itinerary PDF' : 'Generate Itinerary PDF'}
                  </Button>
                )}
              </div>
            </Card>
          ) : (
            /* Empty State — Individual Category */
            <Card variant="surface" className="p-8 text-center space-y-4 rounded-2xl border-lilac">
              <div className="w-14 h-14 mx-auto rounded-full bg-lilac/40 flex items-center justify-center text-primary">
                {activeTabConfig?.icon && <activeTabConfig.icon size={26} />}
              </div>
              <div className="space-y-1.5 max-w-sm mx-auto">
                <h3 className="text-base font-extrabold text-ink">{activeTabConfig?.title}</h3>
                <p className="text-xs font-medium text-ink/70">{activeTabConfig?.desc}</p>
              </div>
              <div className="pt-2">
                <Button size="sm" variant="outline" onClick={() => setIsInlineUploadOpen(true)} leadingIcon={<Plus size={16} />}>
                  Upload File
                </Button>
              </div>
            </Card>
          )}

          <Card variant="surface" className="p-4 space-y-3 border-emerald-200 bg-emerald-50/40">
            <div className="flex items-center space-x-2 text-emerald-700">
              <ShieldCheck size={20} />
              <h2 className="text-xs font-bold text-ink">Automatic Sync Active</h2>
            </div>
            <p className="text-xs text-ink/70 leading-relaxed">
              {APP_NAME} automatically caches your active itinerary, budget, bookings, and attached PDF documents in local IndexedDB whenever you open your trip online.
            </p>

            {syncMeta ? (
              <div className="text-xs text-ink/80 space-y-1 bg-surface p-3 rounded-xl border border-emerald-100">
                <p><strong>Last Auto Sync:</strong> {new Date(syncMeta.lastCachedAt).toLocaleString()}</p>
                <p><strong>Cached Travel Records:</strong> {syncMeta.itemsCount} items</p>
                <p><strong>Cached PDF Documents:</strong> {syncMeta.documentsCount} tickets</p>
              </div>
            ) : (
              <div className="text-xs text-ink/60 bg-surface p-3 rounded-xl border border-lilac/40">
                Trip records will auto-cache automatically as you browse online.
              </div>
            )}
          </Card>

          {/* Cache Maintenance Actions */}
          <Card variant="surface" className="p-4 space-y-3">
            <h3 className="text-xs font-bold text-ink">Cache Management & Maintenance</h3>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                size="sm"
                variant="outline"
                isLoading={refreshing}
                loadingLabel="Refreshing cache..."
                onClick={handleRefreshCache}
                leadingIcon={<RefreshCw size={16} />}
                className="flex-1"
              >
                Refresh offline cache
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={handleClearCache}
                leadingIcon={<Trash2 size={16} />}
                className="flex-1"
              >
                Clear offline cache
              </Button>
            </div>
          </Card>
        </TripCardStack>
      )}
      <DocumentActionModal
        isOpen={Boolean(selectedActionDoc)}
        onClose={() => setSelectedActionDoc(null)}
        document={selectedActionDoc}
        tripId={tripId}
        initialView={actionModalView}
      />
    </TripModulePage>
  );
}

