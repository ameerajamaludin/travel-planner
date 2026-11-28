
'use client';

import React from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { X, User } from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  const [msg, setMsg] = React.useState<{
    text: string;
    type: 'success' | 'error';
  } | null>(null);

  const [loadFailed, setLoadFailed] = React.useState(false);

  const initialFormRef = React.useRef({
    email: '',
    nationality: '',
    age_range: '',
    gender: '',
    religion: '',
    base_currency: 'MYR',
  });

  const [form, setForm] = React.useState(initialFormRef.current);

  const hasUnsaved = (
    Object.keys(form) as Array<keyof typeof form>
  ).some(
    (key) => form[key] !== initialFormRef.current[key]
  );

  React.useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;

    async function load() {
      try {
        setLoading(true);
        setLoadFailed(false);
        setMsg(null);

        const res = await fetch('/api/v1/profile');

        if (!res.ok) {
          throw new Error('Failed to load profile.');
        }

        const json = await res.json();

        if (!json.data) {
          throw new Error('Profile data is unavailable.');
        }

        if (isMounted) {
          const loadedData = {
            email: json.data.email || '',
            nationality: json.data.nationality || '',
            age_range: json.data.ageRange || '',
            gender: json.data.gender || '',
            religion: json.data.religion || '',
            base_currency: json.data.baseCurrency || 'MYR',
          };

          initialFormRef.current = loadedData;
          setForm(loadedData);
        }
      } catch {
        if (isMounted) {
          setLoadFailed(true);
          setMsg({
            text: 'Failed to load profile information.',
            type: 'error',
          });
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  const updateField = (
    field: keyof typeof form,
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleRequestClose = React.useCallback(() => {
    if (saving) return;

    if (hasUnsaved) {
      const confirmed = window.confirm(
        'You have unsaved profile changes. Are you sure you want to close?'
      );

      if (!confirmed) return;

      setForm({ ...initialFormRef.current });
    }

    setMsg(null);
    onClose();
  }, [hasUnsaved, saving, onClose]);

  const popoverRef = React.useRef<HTMLDivElement>(null);

  // Outside click detection
  React.useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        // Prevent closing if click was on the trigger button itself (handled by toggle in Header)
        const targetEl = e.target as HTMLElement;
        if (targetEl.closest('button[aria-label="Open Profile Settings"]')) return;
        handleRequestClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, handleRequestClose]);
  React.useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleRequestClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleRequestClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (saving || loading || loadFailed) return;

    setSaving(true);
    setMsg(null);

    try {
      const res = await fetch('/api/v1/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        initialFormRef.current = { ...form };

        setMsg({
          text: 'Profile updated successfully!',
          type: 'success',
        });
      } else {
        setMsg({
          text: 'Failed to update profile.',
          type: 'error',
        });
      }
    } catch {
      setMsg({
        text: 'Error saving profile.',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      ref={popoverRef}
      className="absolute right-0 top-full mt-2 w-[calc(100vw-2rem)] sm:w-96 max-h-[80vh] overflow-y-auto bg-surface rounded-2xl p-4 sm:p-5 border border-lilac shadow-2xl space-y-3 z-50 text-left animate-in fade-in zoom-in-95 duration-150"
      role="dialog"
      aria-labelledby="profile-popover-title"
    >
      <div className="flex items-center justify-between pb-2.5 border-b border-lilac/40">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <User size={16} />
          </div>
          <div>
            <h2 id="profile-popover-title" className="text-sm font-extrabold text-ink leading-tight">
              Profile Settings
            </h2>
            <p className="text-[10px] font-medium text-ink/70">Personal preferences & account</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRequestClose}
          className="p-1 rounded-lg text-ink/60 hover:text-ink hover:bg-lilac/30 transition-colors"
          aria-label="Close Profile Settings"
        >
          <X size={16} />
        </button>
      </div>

      {loading ? (
        <div className="py-6">
          <LoadingSpinner label="Loading profile..." />
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          {msg && (
            <div
              role={msg.type === 'error' ? 'alert' : 'status'}
              className={`p-2.5 text-[11px] font-semibold rounded-xl border ${
                msg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}
            >
              {msg.text}
            </div>
          )}

          {form.email && (
            <Input
              label="Account Email"
              value={form.email}
              disabled
              className="bg-lilac/10 text-ink/70 cursor-not-allowed text-xs font-medium h-9"
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Input
              label="Base Currency"
              value={form.base_currency}
              onChange={(e) => updateField('base_currency', e.target.value.toUpperCase())}
              placeholder="e.g. MYR"
              className="text-xs font-bold h-9"
            />

            <Input
              label="Nationality"
              value={form.nationality}
              onChange={(e) => updateField('nationality', e.target.value)}
              placeholder="e.g. Malaysian"
              className="text-xs h-9"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Input
              label="Age Range"
              value={form.age_range}
              onChange={(e) => updateField('age_range', e.target.value)}
              placeholder="e.g. 20-30"
              className="text-xs h-9"
            />

            <Input
              label="Dietary / Religion"
              value={form.religion}
              onChange={(e) => updateField('religion', e.target.value)}
              placeholder="e.g. Halal"
              className="text-xs h-9"
            />
          </div>

          <div className="flex items-center justify-end space-x-2 pt-2.5 border-t border-lilac/40">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRequestClose}
              className="font-bold h-8 text-xs"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              size="sm"
              isLoading={saving}
              disabled={loadFailed || saving}
              className="font-bold px-4 h-8 text-xs"
            >
              Save Changes
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};
