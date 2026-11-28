'use client';

import React, { useState, FormEvent } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FormActions } from '@/components/ui/FormActions';
import { Input } from '@/components/ui/Input';
import { CurrencyAmountSlider, type SupportedCurrency } from '@/components/ui/CurrencyAmountSlider';
import { AlertCircle, Check, Clock, Plus, X, ChevronRight, ChevronDown } from 'lucide-react';

function toMinutes(value: string): number | null {
  const match = value.match(/^(\d{2}):(\d{2})$/);
  if (!match) return null;
  return (Number(match[1]) * 60) + Number(match[2]);
}

function addDurationToTime(startTime: string, durationMinutes: number): string {
  const startMinutes = toMinutes(startTime);
  if (startMinutes === null || durationMinutes <= 0 || startMinutes + durationMinutes >= 1440) return '';
  const endMinutes = startMinutes + durationMinutes;
  return `${Math.floor(endMinutes / 60).toString().padStart(2, '0')}:${(endMinutes % 60).toString().padStart(2, '0')}`;
}

function getMinutesBetween(startTime: string, endTime: string): number | null {
  const startMins = toMinutes(startTime);
  const endMins = toMinutes(endTime);
  if (startMins === null || endMins === null || endMins <= startMins) return null;
  return endMins - startMins;
}

function formatDateOption(dateStr: string, index: number): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  if (isNaN(d.getTime())) return `Day ${index + 1} (${dateStr})`;
  const formatted = d.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
  return `${formatted} · Day ${index + 1}`;
}

export interface ActivityFormData {
  title: string;
  targetDate: string;
  time: string;
  endTime: string;
  durationHours: string;
  durationMinutes: string;
  category: string;
  address: string;
  notes: string;
  costAmount: string;
  costCurrency: 'MYR' | 'KRW';
  bookingLink: string;
}

interface ActivityInlineFormProps {
  initialValues?: Partial<ActivityFormData>;
  tripDates: string[];
  onSubmit: (data: ActivityFormData, addAnother?: boolean) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
  isReadOnly?: boolean;
  errorMessage: string | null;
  mode: 'create' | 'edit';
  presentation?: 'inline' | 'dialog';
}

export function ActivityInlineForm({
  initialValues = {},
  tripDates,
  onSubmit,
  onCancel,
  isSubmitting,
  isReadOnly = false,
  errorMessage,
  mode,
  presentation = 'inline',
}: ActivityInlineFormProps) {
  const [title, setTitle] = useState(initialValues.title || '');
  const [targetDate, setTargetDate] = useState(initialValues.targetDate || tripDates[0] || '2026-12-18');
  const [time, setTime] = useState(initialValues.time || '');
  const [endTime, setEndTime] = useState(initialValues.endTime || '');

  const initialDurationMin = React.useMemo(() => {
    if (initialValues.durationHours || initialValues.durationMinutes) {
      const h = Number(initialValues.durationHours || 0);
      const m = Number(initialValues.durationMinutes || 0);
      const total = (h * 60) + m;
      return total > 0 ? String(total) : '';
    }
    const mins = getMinutesBetween(initialValues.time || '', initialValues.endTime || '');
    return mins ? String(mins) : '';
  }, [initialValues.durationHours, initialValues.durationMinutes, initialValues.time, initialValues.endTime]);

  const [durationMin, setDurationMin] = useState(initialDurationMin);
  const [category, setCategory] = useState(initialValues.category || 'sightseeing');
  const [address, setAddress] = useState(initialValues.address || '');
  const [notes, setNotes] = useState(initialValues.notes || '');
  const [costAmount, setCostAmount] = useState(initialValues.costAmount || '');
  const [costCurrency, setCostCurrency] = useState<'MYR' | 'KRW'>(initialValues.costCurrency || 'MYR');
  const [bookingLink, setBookingLink] = useState(initialValues.bookingLink || '');
  const [showAdditional, setShowAdditional] = useState(() => Boolean(initialValues.bookingLink || initialValues.notes));
  const [localError, setLocalError] = useState<string | null>(null);

  const handleStartTimeChange = (nextTime: string) => {
    setTime(nextTime);
    const mins = Number(durationMin);
    if (nextTime && Number.isInteger(mins) && mins > 0 && mins < 1440) {
      setEndTime(addDurationToTime(nextTime, mins));
    } else if (nextTime && endTime) {
      const diff = getMinutesBetween(nextTime, endTime);
      setDurationMin(diff !== null ? String(diff) : '');
    }
  };

  const handleDurationMinChange = (nextDurationStr: string) => {
    setDurationMin(nextDurationStr);
    const mins = Number(nextDurationStr);
    if (time && Number.isInteger(mins) && mins > 0 && mins < 1440) {
      setEndTime(addDurationToTime(time, mins));
    }
  };

  const handleEndTimeChange = (nextEndTime: string) => {
    setEndTime(nextEndTime);
    if (!nextEndTime) {
      setDurationMin('');
      return;
    }
    if (time && nextEndTime) {
      const diff = getMinutesBetween(time, nextEndTime);
      setDurationMin(diff !== null ? String(diff) : '');
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLocalError(null);
    if (!title.trim()) return setLocalError('Activity title is required.');

    if (time && endTime && endTime <= time) {
      return setLocalError('End time must be after start time.');
    }

    const mins = durationMin === '' ? null : Number(durationMin);
    if (mins !== null && (!Number.isInteger(mins) || mins <= 0)) {
      return setLocalError('Duration must be a positive number of minutes.');
    }
    if (mins !== null && !time) {
      return setLocalError('Add a start time to use duration.');
    }
    if (mins !== null && mins >= 1440) {
      return setLocalError('Duration must finish on the same day.');
    }

    if (costAmount.trim() !== '') {
      const num = Number(costAmount);
      if (isNaN(num) || num < 0) return setLocalError('Please enter a valid non-negative cost.');
    }

    if (bookingLink.trim() !== '') {
      try {
        new URL(bookingLink.trim());
      } catch {
        return setLocalError('Booking link must be a valid URL.');
      }
    }

    if (isReadOnly) return;

    const totalMinutes = durationMin ? Number(durationMin) : 0;
    const computedHours = totalMinutes > 0 ? String(Math.floor(totalMinutes / 60)) : '';
    const computedMins = totalMinutes > 0 ? String(totalMinutes % 60) : '';

    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const addAnother = mode === 'create' && submitter?.value === 'save-and-add-another';

    void onSubmit({
      title: title.trim(),
      targetDate,
      time,
      endTime,
      durationHours: computedHours,
      durationMinutes: computedMins,
      category,
      address: address.trim(),
      notes: notes.trim(),
      costAmount: costAmount.trim(),
      costCurrency,
      bookingLink: bookingLink.trim(),
    }, addAnother);
  };

  const activeError = localError || errorMessage;

  const formContent = (
    <div className="space-y-4 p-[18px] sm:p-4">
      {/* Form Header */}
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-base font-semibold text-ink">
            {mode === 'edit' ? 'Edit activity' : 'Add activity'}
          </h3>
          <p className="text-xs text-ink/60 font-normal mt-0.5">
            Only activity name is required.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          aria-label="Close form"
          className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-ink/50 hover:text-ink hover:bg-lilac/30 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          title="Close form"
        >
          <X size={18} />
        </button>
      </div>

      {activeError && (
        <div role="alert" className="p-3 rounded-xl border border-rose-200 bg-rose-50 text-xs font-normal text-rose-800 flex items-center space-x-2">
          <AlertCircle size={16} className="text-rose-600 flex-shrink-0" />
          <span>{activeError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 1. Activity Name */}
        <Input
          label="Activity name *"
          labelClassName="block text-sm font-medium text-ink mb-2"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Gyeongbokgung Palace Tour"
          required
          autoFocus
          disabled={isReadOnly}
          className="text-sm font-normal h-[44px]"
        />

        {/* 2. Date and Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-ink mb-2">Date</label>
            <select
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              disabled={isReadOnly}
              className="w-full h-[44px] px-3 rounded-xl border border-lilac/60 bg-surface text-sm font-normal text-ink focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              {tripDates.map((d, i) => (
                <option key={d} value={d}>{formatDateOption(d, i)}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-2">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={isReadOnly}
              className="w-full h-[44px] px-3 rounded-xl border border-lilac/60 bg-surface text-sm font-normal text-ink focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="sightseeing">Sightseeing</option>
              <option value="dining">Dining / Cafe</option>
              <option value="transport">Transport</option>
              <option value="shopping">Shopping</option>
              <option value="culture">Culture & History</option>
              <option value="accommodation">Accommodation</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
        {/* 3. Schedule Block */}
        <div className="space-y-3 rounded-xl border border-lilac/40 bg-frosted/80 p-[18px] sm:p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1.5 text-xs font-semibold text-ink">
              <Clock size={14} className="text-primary" />
              <span>Schedule</span>
            </div>
            <span className="text-xs text-ink/50 font-normal">Optional</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Start time"
              labelClassName="block text-xs font-medium text-ink mb-2"
              type="time"
              value={time}
              onChange={(e) => handleStartTimeChange(e.target.value)}
              disabled={isReadOnly}
              className="text-sm font-normal h-[44px]"
            />
            <Input
              label="Duration (min)"
              labelClassName="block text-xs font-medium text-ink mb-2"
              type="number"
              min="0"
              placeholder="e.g. 90"
              value={durationMin}
              onChange={(e) => handleDurationMinChange(e.target.value)}
              disabled={isReadOnly}
              className="text-sm font-normal h-[44px]"
            />
            <Input
              label="End time"
              labelClassName="block text-xs font-medium text-ink mb-2"
              type="time"
              value={endTime}
              onChange={(e) => handleEndTimeChange(e.target.value)}
              disabled={isReadOnly}
              className="text-sm font-normal h-[44px]"
            />
          </div>
          <p className="text-[11px] text-ink/50 font-normal">Duration and end time calculate automatically.</p>
        </div>

        {/* 4. Location and Estimated Cost */}
        <div className="space-y-4">
          <Input
            label="Location"
            labelClassName="block text-sm font-medium text-ink mb-2"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            disabled={isReadOnly}
            placeholder="Search or enter a location"
            className="text-sm font-normal h-[44px]"
          />

          <div>
            <CurrencyAmountSlider
              label="Estimated cost"
              value={costAmount}
              currency={costCurrency}
              onValueChange={(val) => setCostAmount(val)}
              onCurrencyChange={(curr, convertedVal) => {
                setCostCurrency(curr as SupportedCurrency);
                setCostAmount(convertedVal);
              }}
              disabled={isReadOnly}
              ariaLabel="Activity estimated cost"
              defaultMaxMyr={2000}
            />
          </div>
        </div>

        {/* 5. Collapsible Additional Details */}
        <div className="pt-2 border-t border-lilac/30">
          <button
            type="button"
            onClick={() => setShowAdditional(!showAdditional)}
            className="w-full flex items-center justify-between py-2 text-left group"
          >
            <span className="inline-flex items-center space-x-1.5 text-sm font-medium text-primary group-hover:underline">
              {showAdditional ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
              <span>Additional details</span>
            </span>
            <span className="text-xs font-normal text-ink/50">Booking link, notes</span>
          </button>

          {showAdditional && (
            <div className="space-y-4 pt-2">
              <Input
                label="Booking link / Ticket URL"
                labelClassName="block text-sm font-medium text-ink mb-2"
                type="url"
                value={bookingLink}
                onChange={(e) => setBookingLink(e.target.value)}
                disabled={isReadOnly}
                placeholder="https://..."
                className="text-sm font-normal h-[44px]"
              />
              <Input
                label="Notes / Tips"
                labelClassName="block text-sm font-medium text-ink mb-2"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                disabled={isReadOnly}
                placeholder="e.g. Bring passport, opens 9:00 AM"
                className="text-sm font-normal h-[44px]"
              />
            </div>
          )}
        </div>

        {/* Form Actions */}
        <FormActions className={presentation === 'dialog' ? 'sticky bottom-0 z-10 -mx-1 bg-surface/95 px-1 pb-1 backdrop-blur-sm' : ''}>
          <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          {mode === 'create' && (
            <Button
              type="submit"
              name="submitAction"
              value="save-and-add-another"
              variant="outline"
              size="sm"
              isLoading={isSubmitting}
              loadingLabel="Saving activity..."
              disabled={isReadOnly}
              leadingIcon={<Plus size={16} />}
            >
              Save &amp; add another
            </Button>
          )}
          <Button
            type="submit"
            name="submitAction"
            value="save"
            size="sm"
            isLoading={isSubmitting}
            loadingLabel="Saving activity..."
            disabled={isReadOnly}
            leadingIcon={<Check size={16} />}
          >
            {mode === 'edit' ? 'Save changes' : 'Save activity'}
          </Button>
        </FormActions>
      </form>
    </div>
  );

  if (presentation === 'dialog') {
    return formContent;
  }

  return (
    <Card variant="surface" className="rounded-2xl border border-lilac/60 bg-surface p-0 shadow-sm">
      {formContent}
    </Card>
  );
}
