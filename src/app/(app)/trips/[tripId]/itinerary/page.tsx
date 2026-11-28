'use client';

import React from 'react';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { AskDubuButton } from '@/components/ui/AskDubuButton';
import { Plus, Clock, Calendar as CalendarIcon, MapPin, ArrowLeft, ExternalLink, Edit2, Trash2, AlertCircle, Link as LinkIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { useItineraryData, ItineraryActivityRecord } from '@/lib/hooks/use-itinerary-data';
import { ActivityInlineForm, ActivityFormData } from '@/components/itinerary/ActivityInlineForm';
import { ActivityMobileDialog } from '@/components/itinerary/ActivityMobileDialog';
import { TripModuleHeader } from '@/components/layout/TripModuleHeader';
import { TripCardStack, TripModuleContainer, TripModulePage, TripModuleSection } from '@/components/layout/TripModuleLayout';
import { useOnlineStatus } from '@/lib/offline/use-online-status';

const MAP_FEATURE_ENABLED = false;

// Helper to generate full date array between start_date & end_date
function generateTripDates(
  startDateStr?: string | null,
  endDateStr?: string | null
): string[] {
  if (!startDateStr || !endDateStr) return [];

  const start = new Date(`${startDateStr}T00:00:00Z`);
  const end = new Date(`${endDateStr}T00:00:00Z`);

  if (
    isNaN(start.getTime()) ||
    isNaN(end.getTime()) ||
    end < start
  ) {
    return [];
  }

  const dates: string[] = [];
  const current = new Date(start);

  while (current <= end) {
    dates.push(current.toISOString().split('T')[0]);
    current.setUTCDate(current.getUTCDate() + 1);
  }

  return dates;
}

function formatDateTabLabel(dateStr: string, index: number): { dayNum: string; dateFormatted: string } {
  const d = new Date(dateStr);
  const dayNum = `Day ${index + 1}`;
  if (isNaN(d.getTime())) return { dayNum, dateFormatted: dateStr };
  
const dateFormatted = d.toLocaleDateString('en-US', {
  month: 'short',
  day: 'numeric',
  weekday: 'short',
  timeZone: 'UTC'
});

  return { dayNum, dateFormatted };
}

function formatSelectedDateTitle(dateStr: string): string {
  if (!dateStr) return 'Activities';
  const d = new Date(`${dateStr}T00:00:00Z`);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
}

function formatDateSelectorMonthLabel(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(`${dateStr}T00:00:00Z`);
  if (isNaN(date.getTime())) return '';

  return date.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function getDaySubtext(dateStr: string, tripDates: string[], activityCount: number): string {
  const index = tripDates.indexOf(dateStr);
  const dayPrefix = index >= 0 ? `Day ${index + 1}` : '';
  const countStr = `${activityCount} ${activityCount === 1 ? 'activity' : 'activities'}`;
  return dayPrefix ? `${dayPrefix} · ${countStr}` : countStr;
}

function formatActivityTime(value?: string | null): string {
  if (!value) return '';

  const match = value.match(/(?:^|T| )(\d{2}:\d{2})(?::|$)/);

  return match?.[1] ?? '';
}

function formatActivityTimeRange(start?: string | null, end?: string | null): string {
  const formatTime = (value?: string | null) => {
    const time = formatActivityTime(value);
    if (!time) return '';
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const twelveHour = hours % 12 || 12;
    return `${twelveHour}:${minutes.toString().padStart(2, '0')} ${period}`;
  };

  const startTime = formatTime(start);
  const endTime = formatTime(end);
  if (!startTime || !endTime) return startTime;

  const [startHours, startMinutes] = formatActivityTime(start).split(':').map(Number);
  const [endHours, endMinutes] = formatActivityTime(end).split(':').map(Number);
  const durationMinutes = ((endHours * 60) + endMinutes) - ((startHours * 60) + startMinutes);
  const duration = durationMinutes > 0
    ? ` · ${Math.floor(durationMinutes / 60) ? `${Math.floor(durationMinutes / 60)}h` : ''}${Math.floor(durationMinutes / 60) && durationMinutes % 60 ? ' ' : ''}${durationMinutes % 60 ? `${durationMinutes % 60}m` : ''}`
    : '';

  return `${startTime} – ${endTime}${duration}`;
}

function toFriendlyErrorMessage(err: unknown, fallback: string): string {
  console.error('[Itinerary error details]:', err);
  if (err instanceof Error) {
    const msg = err.message;
    if (msg.includes('offline') || msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
      return 'Unable to reach the server. Please check your connection and try again.';
    }
    if (
      msg.includes('required') ||
      msg.includes('valid') ||
      msg.includes('after') ||
      msg.includes('duration') ||
      msg.includes('Duration') ||
      msg.includes('URL') ||
      msg.includes('Cost') ||
      msg.includes('date')
    ) {
      return msg;
    }
    if (msg.includes('UNAUTHORIZED') || msg.includes('Authentication')) {
      return 'Your session has expired. Please sign in again.';
    }
    if (msg.includes('404') || msg.includes('not found')) {
      return 'The requested trip or activity could not be found.';
    }
  }
  return fallback;
}

function ActivityCardSkeleton() {
  return (
    <div className="space-y-3 rounded-2xl border border-lilac/40 bg-surface p-[18px] shadow-sm animate-pulse sm:p-4">
      <div className="flex items-center space-x-2">
        <div className="h-5 w-28 bg-lilac/40 rounded-md" />
        <div className="h-5 w-20 bg-lilac/20 rounded-md" />
      </div>
      <div className="h-5 w-3/4 bg-lilac/50 rounded-md" />
      <div className="h-4 w-1/2 bg-lilac/30 rounded-md" />
      <div className="flex justify-between items-center pt-1">
        <div className="h-4 w-20 bg-lilac/20 rounded-md" />
        <div className="h-4 w-24 bg-lilac/40 rounded-md" />
      </div>
    </div>
  );
}

export default function ItineraryPage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params?.tripId ?? '';

  // View Switcher Tab State (Timeline default)
  const [activeView, setActiveView] = React.useState<'timeline' | 'calendar' | 'map'>('timeline');

  // Ref for day selector scrollbar navigation
  const dateBarRef = React.useRef<HTMLDivElement>(null);
  const dateTileRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const dateScrollbarTrackRef = React.useRef<HTMLDivElement>(null);
  const dateScrollbarDragRef = React.useRef<{ startX: number; startScrollLeft: number } | null>(null);
  const [dateRailMetrics, setDateRailMetrics] = React.useState({ overflows: false, scrollRatio: 0, thumbRatio: 1 });

  const syncDateRailMetrics = React.useCallback(() => {
    const dateBar = dateBarRef.current;
    if (!dateBar) return;

    const maxScrollLeft = Math.max(0, dateBar.scrollWidth - dateBar.clientWidth);
    const overflows = maxScrollLeft > 1;
    setDateRailMetrics({
      overflows,
      scrollRatio: overflows ? dateBar.scrollLeft / maxScrollLeft : 0,
      thumbRatio: overflows ? Math.min(1, dateBar.clientWidth / dateBar.scrollWidth) : 1,
    });
  }, []);

  const scrollDateBar = (direction: 'left' | 'right') => {
    if (dateBarRef.current) {
      dateBarRef.current.scrollBy({
        left: direction === 'left' ? -180 : 180,
        behavior: 'smooth',
      });
    }
  };

  const handleDateScrollbarPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const dateBar = dateBarRef.current;
    if (!dateBar || !dateRailMetrics.overflows) return;

    dateScrollbarDragRef.current = { startX: event.clientX, startScrollLeft: dateBar.scrollLeft };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleDateScrollbarPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const dateBar = dateBarRef.current;
    const track = dateScrollbarTrackRef.current;
    const dragState = dateScrollbarDragRef.current;
    if (!dateBar || !track || !dragState) return;

    const maxScrollLeft = dateBar.scrollWidth - dateBar.clientWidth;
    const maxThumbTravel = track.clientWidth * (1 - dateRailMetrics.thumbRatio);
    if (maxScrollLeft <= 0 || maxThumbTravel <= 0) return;

    dateBar.scrollLeft = dragState.startScrollLeft + ((event.clientX - dragState.startX) / maxThumbTravel) * maxScrollLeft;
  };

  const handleDateScrollbarPointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dateScrollbarDragRef.current) {
      dateScrollbarDragRef.current = null;
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  // Shared Data Hook Foundation (Batch 01)
  const { loading, error, trip, days, activities, refetch, removeActivity } = useItineraryData(tripId);
  const isOnline = useOnlineStatus();
  const hasItineraryData = Boolean(trip) || days.length > 0 || activities.length > 0;

  // Derived Trip Dates & Selected Date State (preserves selected date across tab switches)
  const tripDates = React.useMemo(() => {
    return generateTripDates(trip?.startDate, trip?.endDate);
  }, [trip?.startDate, trip?.endDate]);

  const [selectedDate, setSelectedDate] = React.useState<string>('');

  React.useEffect(() => {
    if (!tripDates.length) {
      setSelectedDate('');
      return;
    }

    if (!tripDates.includes(selectedDate)) {
      setSelectedDate(tripDates[0]);
    }
  }, [tripDates, selectedDate]);

  React.useEffect(() => {
    const dateBar = dateBarRef.current;
    if (!dateBar) return;

    const frame = window.requestAnimationFrame(syncDateRailMetrics);
    const resizeObserver = new ResizeObserver(syncDateRailMetrics);
    resizeObserver.observe(dateBar);
    window.addEventListener('resize', syncDateRailMetrics);

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener('resize', syncDateRailMetrics);
    };
  }, [syncDateRailMetrics, tripDates.length]);

  React.useEffect(() => {
    if (!selectedDate || !window.matchMedia('(max-width: 639px)').matches) return;
    dateTileRefs.current[selectedDate]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
  }, [selectedDate]);

  // day_id is the authoritative association between an activity and itinerary date.
  const activitiesByDate = React.useMemo(() => {
    const dateByDayId = new Map(days.map((day) => [day.id, day.local_date]));
    const grouped = new Map<string, ItineraryActivityRecord[]>();

    for (const activity of activities) {
      const date = dateByDayId.get(activity.day_id);

      if (!date) continue;

      const existing = grouped.get(date) ?? [];
      existing.push(activity);
      grouped.set(date, existing);
    }

    return grouped;
  }, [days, activities]);

  // Selected Day's Scheduled Activities (sorted chronologically)
  const dayActivities = React.useMemo(() => {
    return [...(activitiesByDate.get(selectedDate) ?? [])].sort((a, b) => {
      const aTime = a.start_local || '';
      const bTime = b.start_local || '';

      if (!aTime && !bTime) return 0;
      if (!aTime) return 1;
      if (!bTime) return -1;

      return aTime.localeCompare(bTime);
    });
  }, [activitiesByDate, selectedDate]);

  // Inline Form & Delete States
  const [isCreatingInline, setIsCreatingInline] = React.useState(false);
  const [editingActivityId, setEditingActivityId] = React.useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);
  const [createFormKey, setCreateFormKey] = React.useState(0);
  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);
  const deleteInFlightRef = React.useRef<string | null>(null);
  const [isMobileViewport, setIsMobileViewport] = React.useState(false);

  React.useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)');
    const updateViewportMode = () => setIsMobileViewport(mediaQuery.matches);
    updateViewportMode();
    mediaQuery.addEventListener('change', updateViewportMode);
    return () => mediaQuery.removeEventListener('change', updateViewportMode);
  }, []);

  const handleStartCreateInline = () => {
    if (!isOnline) return;
    setActiveView('timeline');
    setEditingActivityId(null);
    setConfirmDeleteId(null);
    setFormError(null);
    setDeleteError(null);
    setIsCreatingInline(true);
  };

  const handleStartEditInline = (act: ItineraryActivityRecord) => {
    if (!isOnline) return;
    setIsCreatingInline(false);
    setConfirmDeleteId(null);
    setFormError(null);
    setDeleteError(null);
    setEditingActivityId(act.id);
  };

  const handleDeleteConfirmationChange = (activityId: string) => {
    setDeleteError(null);
    setConfirmDeleteId((currentId) => (currentId === activityId ? null : activityId));
  };

  const handleFormSubmit = async (
    formData: ActivityFormData,
    mode: 'create' | 'edit',
    editId?: string,
    addAnother = false,
  ) => {
    if (!tripId || submitting) return;
    setFormError(null);

    try {
      if (!isOnline) {
        throw new Error('You’re offline. Reconnect to make itinerary changes.');
      }
      if (!formData.title.trim()) {
        throw new Error('Activity name is required.');
      }

      if (!tripDates.includes(formData.targetDate)) {
        throw new Error('Please select a valid trip date.');
      }

      if (mode === 'edit' && !editId) {
        throw new Error('Activity ID is missing.');
      }

      setSubmitting(true);
      let dayId = days.find((d) => d.local_date === formData.targetDate)?.id;

      if (!dayId && formData.targetDate) {
        const createDayRes = await fetch(`/api/v1/trips/${tripId}/itinerary/activities`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ local_date: formData.targetDate }),
        });

        if (!createDayRes.ok) {
          const errJson = await createDayRes.json().catch(() => null);
          throw new Error(errJson?.error?.message || 'Failed to create itinerary day');
        }

        const dayJson = await createDayRes.json();
        dayId = dayJson.data?.id;
      }

      if (!dayId) {
        throw new Error('Unable to resolve itinerary day. Please try again.');
      }

      const rawCost = formData.costAmount.trim();
      const costNum = rawCost === '' ? null : Number(rawCost);

      if (costNum !== null && (!Number.isFinite(costNum) || costNum < 0)) {
        throw new Error('Please enter a valid cost.');
      }

      if (formData.costCurrency !== 'MYR' && formData.costCurrency !== 'KRW') {
        throw new Error('Unsupported currency.');
      }

      if (formData.time && formData.endTime && formData.endTime <= formData.time) {
        throw new Error('End Time must be after Start Time.');
      }

      const costMinor =
        costNum === null
          ? null
          : formData.costCurrency === 'KRW'
            ? Math.round(costNum)
            : Math.round(costNum * 100);

      if (costMinor !== null && !Number.isSafeInteger(costMinor)) {
        throw new Error('Cost is too large.');
      }

      const existingActivity = activities.find((activity) => activity.id === editId);
      const targetDayActivities = activities.filter((activity) => activity.day_id === dayId);
      const nextSortOrder =
        Math.max(-1, ...targetDayActivities.map((activity) => activity.sort_order ?? -1)) + 1;
      const sortOrder =
        mode === 'edit' && existingActivity?.day_id === dayId
          ? existingActivity.sort_order
          : nextSortOrder;

      const payload = {
        day_id: dayId,
        title: formData.title.trim(),
        start_local: formData.time || null,
        end_local: formData.endTime || null,
        category: formData.category,
        address: formData.address || null,
        notes: formData.notes || null,
        cost_minor: costMinor,
        currency: formData.costCurrency,
        booking_link: formData.bookingLink || null,
        sort_order: sortOrder,
      };

      if (mode === 'create') {
        const res = await fetch(`/api/v1/trips/${tripId}/itinerary/activities`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const errJson = await res.json().catch(() => null);
          throw new Error(errJson?.error?.message || 'Failed to create activity');
        }
        if (addAnother) {
          setCreateFormKey((currentKey) => currentKey + 1);
          setIsCreatingInline(true);
        } else {
          setIsCreatingInline(false);
        }
      } else if (mode === 'edit' && editId) {
        const res = await fetch(`/api/v1/trips/${tripId}/itinerary/activities/${editId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const errJson = await res.json().catch(() => null);
          throw new Error(errJson?.error?.message || 'Failed to update activity');
        }
        setEditingActivityId(null);
      }

      setSelectedDate(formData.targetDate);

      try {
        await refetch();
      } catch (refetchErr) {
        console.error('[Itinerary refetch error]:', refetchErr);
      }
    } catch (err) {
      setFormError(toFriendlyErrorMessage(err, 'Failed to save activity. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteActivity = async (actId: string) => {
    if (!tripId || submitting || deleteInFlightRef.current) return;
    setDeleteError(null);
    try {
      if (!isOnline) {
        throw new Error('You’re offline. Reconnect to make itinerary changes.');
      }
      deleteInFlightRef.current = actId;
      setSubmitting(true);
      const res = await fetch(`/api/v1/trips/${encodeURIComponent(tripId)}/itinerary/activities/${encodeURIComponent(actId)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error?.message || `Failed to delete activity (${res.status})`);
      }
      await removeActivity(actId);
      setConfirmDeleteId(null);
      setDeleteError(null);
      if (editingActivityId === actId) setEditingActivityId(null);
      void refetch();
    } catch (err) {
      setDeleteError(toFriendlyErrorMessage(err, 'Failed to delete activity. Please try again.'));
    } finally {
      deleteInFlightRef.current = null;
      setSubmitting(false);
    }
  };

  if (loading && !activities.length && !days.length) {
    return (
      <div className="space-y-4 pb-12">
        <div className="h-20 w-full bg-frosted rounded-2xl border border-lilac/40 animate-pulse" />
        <div className="flex space-x-2">
          <div className="h-10 w-24 bg-surface rounded-2xl border border-lilac/40 animate-pulse" />
          <div className="h-10 w-24 bg-surface rounded-2xl border border-lilac/40 animate-pulse" />
          <div className="h-10 w-24 bg-surface rounded-2xl border border-lilac/40 animate-pulse" />
        </div>
        <div className="space-y-3 pt-2">
          <ActivityCardSkeleton />
          <ActivityCardSkeleton />
          <ActivityCardSkeleton />
        </div>
      </div>
    );
  }

  if (!loading && !hasItineraryData && error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] space-y-3 text-center">
        <AlertCircle size={32} className="text-rose-600" />
        <h1 className="text-base font-extrabold text-ink">Unable to load itinerary</h1>
        <p role="alert" className="max-w-sm text-xs font-medium text-ink/70">{error}</p>
        <Button size="sm" onClick={() => void refetch()} className="font-bold">Retry</Button>
      </div>
    );
  }

  if (!loading && !hasItineraryData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px] space-y-3 text-center">
        <AlertCircle size={32} className="text-ink/60" />
        <h1 className="text-base font-extrabold text-ink">Trip unavailable</h1>
        <p className="max-w-sm text-xs font-medium text-ink/70">This trip is unavailable or no longer accessible.</p>
        <Button size="sm" onClick={() => void refetch()} className="font-bold">Retry</Button>
      </div>
    );
  }

  return (
    <TripModulePage className="pb-12">
      <TripModuleContainer>
      {/* Header */}
      <TripModuleHeader
        title="Trip Itinerary"
        subtitle="Plan your days in Korea"
        icon="/illustrations/features/feature-itinerary.svg"
        backHref={`/trips/${tripId}/overview`}
        backLabel="Back to overview"
        actions={<AskDubuButton tripId={tripId} className="h-12 rounded-[14px] md:h-[44px] md:rounded-xl" />}
        mobileVariant="cardless"
      />

      {(loading && hasItineraryData) || !isOnline ? (
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-lilac/60 bg-frosted text-xs font-normal text-ink/70">
          <span>{!isOnline ? 'Offline — showing available itinerary data.' : 'Refreshing itinerary…'}</span>
          {loading && hasItineraryData && <LoadingSpinner size="sm" />}
        </div>
      ) : null}

      {/* View Switcher Tabs (Timeline Default) */}
      <div className="flex w-full min-w-0 space-x-1 rounded-xl border border-lilac/40 bg-frosted p-1 sm:max-w-sm md:max-w-none">
        <button
          type="button"
          onClick={() => setActiveView('timeline')}
          className={`flex-1 min-h-[44px] flex items-center justify-center space-x-1.5 py-1.5 px-3 rounded-lg text-xs sm:text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            activeView === 'timeline'
              ? 'bg-primary text-white shadow-sm'
              : 'text-ink/80 hover:bg-lilac/30'
          }`}
        >
          <Clock size={14} />
          <span>Timeline</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('calendar')}
          className={`flex-1 min-h-[44px] flex items-center justify-center space-x-1.5 py-1.5 px-3 rounded-lg text-xs sm:text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            activeView === 'calendar'
              ? 'bg-primary text-white shadow-sm'
              : 'text-ink/80 hover:bg-lilac/30'
          }`}
        >
          <CalendarIcon size={14} />
          <span>Calendar</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('map')}
          className={`flex-1 min-h-[44px] flex items-center justify-center space-x-1.5 py-1.5 px-3 rounded-lg text-xs sm:text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            activeView === 'map'
              ? 'bg-primary text-white shadow-sm'
              : 'text-ink/80 hover:bg-lilac/30'
          }`}
        >
          <MapPin size={14} />
          <span>Map</span>
        </button>
      </div>

      {/* Date Bar Selector */}
      {activeView !== 'map' && (
        <div className="mx-0.5 min-w-0 sm:mx-0">
          <p className="mb-2 text-sm font-medium text-ink/70 sm:hidden">
            {formatDateSelectorMonthLabel(selectedDate || tripDates[0] || '')}
          </p>

          <div className="relative flex min-w-0 items-center group">
          <button
            type="button"
            onClick={() => scrollDateBar('left')}
            aria-label="Scroll previous days"
            className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full bg-surface border border-lilac/60 text-ink/70 hover:text-primary hover:border-primary shadow-xs transition-all mr-1.5 flex-shrink-0 z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            title="Previous days"
          >
            <ChevronLeft size={16} />
          </button>

        <div
          ref={dateBarRef}
            id="itinerary-date-selector"
            onScroll={syncDateRailMetrics}
            className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-1 scrollbar-none scroll-smooth"
        >
          {tripDates.map((dateStr, index) => {
            const isSelected = selectedDate === dateStr;
            const countForDate = activitiesByDate.get(dateStr)?.length ?? 0;
            const d = new Date(`${dateStr}T00:00:00Z`);
            const weekday = !isNaN(d.getTime()) ? d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }) : `Day ${index + 1}`;
            const dayNum = !isNaN(d.getTime()) ? d.getUTCDate() : index + 1;

            return (
              <button
                key={dateStr}
                ref={(element) => { dateTileRefs.current[dateStr] = element; }}
                type="button"
                aria-label={`Select ${weekday}, Day ${index + 1}`}
                onClick={() => {
                  setSelectedDate(dateStr);
                  setIsCreatingInline(false);
                  setEditingActivityId(null);
                  setConfirmDeleteId(null);
                  setDeleteError(null);
                }}
                className={`flex h-[66px] w-[52px] flex-shrink-0 flex-col items-center justify-center rounded-2xl border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:h-14 sm:w-16 ${
                  isSelected
                    ? 'bg-primary text-white border-primary shadow-sm'
                    : 'bg-surface hover:bg-lilac/20 border-lilac/50 text-ink'
                }`}
              >
                <span className={`text-[11px] font-medium leading-none ${isSelected ? 'text-white/90' : 'text-ink/60'}`}>
                  {weekday}
                </span>
                <span className="text-sm font-bold leading-tight mt-0.5">
                  {dayNum}
                </span>
                <span className="h-1.5 mt-0.5 flex items-center justify-center">
                  {countForDate > 0 ? (
                    <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-primary'}`} />
                  ) : (
                    <span className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white/30' : 'bg-lilac/40'}`} />
                  )}
                </span>
              </button>
            );
          })}
        </div>

          <button
            type="button"
            onClick={() => scrollDateBar('right')}
            aria-label="Scroll next days"
            className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full bg-surface border border-lilac/60 text-ink/70 hover:text-primary hover:border-primary shadow-xs transition-all ml-1.5 flex-shrink-0 z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            title="Next days"
          >
            <ChevronRight size={16} />
          </button>
          </div>

          {dateRailMetrics.overflows && (
            <div
              ref={dateScrollbarTrackRef}
              aria-label="Itinerary dates scrollbar"
              onPointerDown={handleDateScrollbarPointerDown}
              onPointerMove={handleDateScrollbarPointerMove}
              onPointerUp={handleDateScrollbarPointerEnd}
              onPointerCancel={handleDateScrollbarPointerEnd}
              className="relative mt-2 h-[5px] w-full touch-none rounded-full bg-[#E8E0F3] sm:hidden"
            >
              <div
                className="absolute left-0 top-0 h-[5px] rounded-full bg-[#9579DE]"
                style={{
                  width: `${dateRailMetrics.thumbRatio * 100}%`,
                  left: `${dateRailMetrics.scrollRatio * (1 - dateRailMetrics.thumbRatio) * 100}%`,
                }}
              />
            </div>
          )}
        </div>
      )}

      {/* Error Notice */}
      {error && (
        <div role="alert" className="p-3 rounded-2xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-800 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <AlertCircle size={16} className="text-rose-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <Button size="sm" variant="ghost" onClick={() => void refetch()} className="min-h-[44px] px-2 text-rose-800">Retry</Button>
        </div>
      )}

      {/* TIMELINE VIEW */}
      {activeView === 'timeline' && (
        <TripModuleSection>
          <div className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-[18px] font-semibold text-ink">
                {formatSelectedDateTitle(selectedDate)}
              </h2>
              <p className="text-xs font-normal text-ink/70">
                {getDaySubtext(selectedDate, tripDates, dayActivities.length)}
              </p>
            </div>
            <Button
              onClick={handleStartCreateInline}
              disabled={!isOnline}
              size="sm"
              leadingIcon={<Plus size={16} />}
              className="self-start sm:self-auto"
            >
              Add activity
            </Button>
          </div>

          {/* Activity Cards List */}
          {dayActivities.length === 0 && !isCreatingInline ? (
            <EmptyState
              illustration="/illustrations/states/empty-itinerary.png"
              illustrationAlt="Empty itinerary"
              title="No activities planned for this day yet."
              description="Add an activity manually below or ask Dubu AI to generate a daily plan."
              action={
                <>
                  <Button
                    size="sm"
                    onClick={handleStartCreateInline}
                    disabled={!isOnline}
                    leadingIcon={<Plus size={16} />}
                    fullWidth
                    className="sm:w-auto"
                  >
                    Add activity
                  </Button>
                  <AskDubuButton tripId={tripId} mode="draft" className="w-full sm:w-auto" />
                </>
              }
            />
          ) : (
            <TripCardStack>
              {dayActivities.map((act) => {
                const isEditingThis = editingActivityId === act.id;
                const isDeletingThis = confirmDeleteId === act.id;

                if (isEditingThis) {
                  return (
                    isMobileViewport ? (
                      <ActivityMobileDialog
                        isOpen
                        onClose={() => setEditingActivityId(null)}
                        dismissible={!submitting}
                      >
                        <ActivityInlineForm
                          key={act.id}
                          presentation="dialog"
                          mode="edit"
                          initialValues={{
                            title: act.title,
                            targetDate: selectedDate,
                            time: formatActivityTime(act.start_local),
                            endTime: formatActivityTime(act.end_local),
                            category: act.category || 'sightseeing',
                            address: act.address || '',
                            notes: act.notes || '',
                            costAmount: act.cost_minor != null ? (act.currency === 'KRW' ? act.cost_minor.toString() : (act.cost_minor / 100).toFixed(2)) : '',
                            costCurrency: (act.currency as 'MYR' | 'KRW') || 'MYR',
                            bookingLink: act.booking_link || '',
                          }}
                          tripDates={tripDates}
                          onSubmit={(data) => handleFormSubmit(data, 'edit', act.id)}
                          onCancel={() => setEditingActivityId(null)}
                          isSubmitting={submitting}
                          isReadOnly={!isOnline}
                          errorMessage={formError}
                        />
                      </ActivityMobileDialog>
                    ) : (
                      <ActivityInlineForm
                        key={act.id}
                        mode="edit"
                        initialValues={{
                          title: act.title,
                          targetDate: selectedDate,
                          time: formatActivityTime(act.start_local),
                          endTime: formatActivityTime(act.end_local),
                          category: act.category || 'sightseeing',
                          address: act.address || '',
                          notes: act.notes || '',
                          costAmount: act.cost_minor != null ? (act.currency === 'KRW' ? act.cost_minor.toString() : (act.cost_minor / 100).toFixed(2)) : '',
                          costCurrency: (act.currency as 'MYR' | 'KRW') || 'MYR',
                          bookingLink: act.booking_link || '',
                        }}
                        tripDates={tripDates}
                        onSubmit={(data) => handleFormSubmit(data, 'edit', act.id)}
                        onCancel={() => setEditingActivityId(null)}
                        isSubmitting={submitting}
                        isReadOnly={!isOnline}
                        errorMessage={formError}
                      />
                    )
                  );
                }

                if (isDeletingThis) {
                  return (
                    isMobileViewport ? (
                      <ActivityMobileDialog
                        isOpen
                        onClose={() => { setConfirmDeleteId(null); setDeleteError(null); }}
                        dismissible={!submitting}
                      >
                        <Card variant="surface" className="rounded-t-3xl border-rose-200 bg-rose-50/80 p-[18px] shadow-none sm:p-4">
                          <div className="flex flex-col gap-3">
                            <div className="flex items-start space-x-2.5 min-w-0">
                              <AlertCircle size={18} className="mt-0.5 flex-shrink-0 text-rose-600" />
                              <div>
                                <h4 className="text-sm font-semibold text-rose-900">Delete this activity?</h4>
                                <p className="mt-0.5 text-xs font-normal text-rose-700/80">This action cannot be undone.</p>
                                {deleteError && <p role="alert" className="mt-1 text-xs font-medium text-rose-800">{deleteError}</p>}
                              </div>
                            </div>
                            <div className="flex flex-wrap justify-end gap-2 border-t border-rose-200 pt-3">
                              <Button type="button" variant="ghost" size="sm" onClick={() => { setConfirmDeleteId(null); setDeleteError(null); }} disabled={submitting}>Cancel</Button>
                              <Button size="sm" variant="danger" onClick={() => handleDeleteActivity(act.id)} isLoading={submitting} disabled={!isOnline || submitting}>Delete</Button>
                            </div>
                          </div>
                        </Card>
                      </ActivityMobileDialog>
                    ) : (
                    <Card key={act.id} variant="surface" className="rounded-2xl border border-rose-200 bg-rose-50/80 p-[18px] shadow-sm sm:p-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start space-x-2.5 min-w-0">
                          <AlertCircle size={18} className="text-rose-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <h4 className="text-sm font-semibold text-rose-900">Delete this activity?</h4>
                            <p className="text-xs font-normal text-rose-700/80 mt-0.5">This action cannot be undone.</p>
                            {deleteError && (
                              <p role="alert" className="text-xs font-medium text-rose-800 mt-1">{deleteError}</p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 self-end sm:self-auto flex-shrink-0">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => { setConfirmDeleteId(null); setDeleteError(null); }}
                            disabled={submitting}
                          >
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => handleDeleteActivity(act.id)}
                            isLoading={submitting}
                            disabled={!isOnline || submitting}
                            className="min-h-[44px] px-4 text-xs sm:text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700"
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    </Card>
                    )
                  );
                }

                return (
                  <Card key={act.id} variant="surface" className="rounded-2xl border border-lilac/50 bg-surface p-[18px] shadow-xs sm:p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5 flex-1 min-w-0">
                        {/* 1. Time range & duration on first row */}
                        <div className="flex items-center space-x-1 text-xs font-medium text-primary">
                          <Clock size={13} className="flex-shrink-0" />
                          <span>{formatActivityTimeRange(act.start_local, act.end_local) || 'All day'}</span>
                        </div>

                        {/* 2. Primary Heading */}
                        <h4 className="text-[16px] font-semibold text-ink leading-snug">{act.title}</h4>

                        {/* 3. Location */}
                        {act.address && (
                          <p className="text-sm font-normal text-ink/70 flex items-center space-x-1.5 truncate">
                            <MapPin size={14} className="text-primary flex-shrink-0" />
                            <span>{act.address}</span>
                          </p>
                        )}

                        {/* 4. Secondary Row: Category & Estimated Cost */}
                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <span className="text-sm font-normal text-ink/70 capitalize">{act.category}</span>
                          {act.cost_minor != null && (
                            <span className="text-sm font-semibold text-emerald-700">
                              {act.currency || 'MYR'} {act.currency === 'KRW' ? act.cost_minor.toLocaleString() : (act.cost_minor / 100).toFixed(2)}
                            </span>
                          )}
                        </div>

                        {/* 5. Notes as subtle body text */}
                        {act.notes && (
                          <p className="text-xs font-normal text-ink/70 pt-2 border-t border-lilac/30 mt-2">
                            {act.notes}
                          </p>
                        )}

                        {/* 6. Booking link */}
                        {act.booking_link && (
                          <div className="pt-1">
                            <a
                              href={act.booking_link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center space-x-1 text-sm font-normal text-primary hover:underline"
                            >
                              <LinkIcon size={13} />
                              <span>View booking</span>
                              <ExternalLink size={11} />
                            </a>
                          </div>
                        )}
                      </div>

                      {/* Top Right Controls */}
                      <div className="flex items-center space-x-1 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => handleStartEditInline(act)}
                          disabled={!isOnline}
                          aria-label="Edit activity"
                          className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-ink/50 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteConfirmationChange(act.id)}
                          disabled={!isOnline}
                          aria-label="Delete activity"
                          className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-ink/50 hover:text-rose-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </TripCardStack>
          )}

          {isCreatingInline && (
            isMobileViewport ? (
              <ActivityMobileDialog
                isOpen
                onClose={() => setIsCreatingInline(false)}
                dismissible={!submitting}
              >
                <ActivityInlineForm
                  key={createFormKey}
                  presentation="dialog"
                  mode="create"
                  initialValues={{ targetDate: selectedDate }}
                  tripDates={tripDates}
                  onSubmit={(data, addAnother) => handleFormSubmit(data, 'create', undefined, addAnother)}
                  onCancel={() => setIsCreatingInline(false)}
                  isSubmitting={submitting}
                  isReadOnly={!isOnline}
                  errorMessage={formError}
                />
              </ActivityMobileDialog>
            ) : (
              <ActivityInlineForm
                key={createFormKey}
                mode="create"
                initialValues={{ targetDate: selectedDate }}
                tripDates={tripDates}
                onSubmit={(data, addAnother) => handleFormSubmit(data, 'create', undefined, addAnother)}
                onCancel={() => setIsCreatingInline(false)}
                isSubmitting={submitting}
                isReadOnly={!isOnline}
                errorMessage={formError}
              />
            )
          )}
        </TripModuleSection>
      )}

      {/* CALENDAR VIEW */}
      {activeView === 'calendar' && (
        <TripModuleSection>
          <div className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <h3 className="text-[16px] font-semibold text-ink">Calendar schedule overview</h3>
            <Button
              onClick={handleStartCreateInline}
              disabled={!isOnline}
              size="sm"
              leadingIcon={<Plus size={16} />}
              className="self-start sm:self-auto"
            >
              Add activity
            </Button>
          </div>
          {activities.length === 0 ? (
            <EmptyState
              illustration="/illustrations/states/empty-itinerary.png"
              illustrationAlt="Empty itinerary"
              title="No activities planned for this trip yet."
              description="Add an activity manually below or ask Dubu AI to generate a daily plan."
              action={
                <>
                  <Button
                    size="sm"
                    onClick={handleStartCreateInline}
                    disabled={!isOnline}
                    leadingIcon={<Plus size={16} />}
                    fullWidth
                    className="sm:w-auto"
                  >
                    Add activity
                  </Button>
                  <AskDubuButton tripId={tripId} mode="draft" className="w-full sm:w-auto" />
                </>
              }
            />
          ) : (
            <Card variant="surface" className="space-y-3 rounded-2xl border-lilac p-[18px] text-center sm:p-4">
              <CalendarIcon size={32} className="mx-auto text-primary" />
              <p className="mx-auto max-w-sm text-xs font-normal text-ink/70">
                {tripDates.length} days scheduled from {tripDates[0]} to {tripDates[tripDates.length - 1]}.
              </p>
              <div className="mx-auto grid max-w-md grid-cols-1 gap-2 text-left sm:grid-cols-2">
                {tripDates.map((d, idx) => {
                  const count = activitiesByDate.get(d)?.length ?? 0;
                  return (
                    <div key={d} className="flex items-center justify-between rounded-xl border border-lilac/50 bg-frosted p-2.5 text-sm font-normal">
                      <span>Day {idx + 1} ({d})</span>
                      <span className="font-semibold text-primary">{count} {count === 1 ? 'activity' : 'activities'}</span>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}
        </TripModuleSection>
      )}

      {/* MAP VIEW */}
      {activeView === 'map' && (
        MAP_FEATURE_ENABLED ? (
          <TripModuleSection>
            <h3 className="text-[16px] font-semibold text-ink">Interactive location map</h3>
            <Card variant="surface" className="space-y-3 rounded-2xl border-lilac p-[18px] text-center sm:p-4">
              <MapPin size={32} className="mx-auto text-primary" />
              <p className="mx-auto max-w-sm text-xs font-normal text-ink/70">
                Map pins for scheduled activities in Korea will appear here based on addresses provided.
              </p>
              <div className="mx-auto max-w-md space-y-2 text-left">
                {dayActivities.filter((a) => a.address).map((a) => (
                  <div key={a.id} className="flex items-center space-x-2 rounded-xl border border-lilac/50 bg-frosted p-2.5 text-sm font-normal">
                    <MapPin size={14} className="flex-shrink-0 text-primary" />
                    <span className="font-semibold text-ink">{a.title}:</span>
                    <span className="truncate text-ink/70">{a.address}</span>
                  </div>
                ))}
                {dayActivities.filter((a) => a.address).length === 0 && (
                  <p className="text-center text-xs font-normal italic text-ink/60">No addresses added to activities on this day yet.</p>
                )}
              </div>
            </Card>
          </TripModuleSection>
        ) : (
          <EmptyState
            illustration="/mascots/dubu/dubu-exploring.png"
            illustrationAlt="Dubu bear exploring and preparing the map"
            title="Dubu is getting the map ready for your next adventure!"
          />
        )
      )}
      </TripModuleContainer>
    </TripModulePage>
  );
}


