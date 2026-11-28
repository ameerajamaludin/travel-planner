'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function ProfileSettingsPage() {
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [msg, setMsg] = React.useState<string | null>(null);

  const [form, setForm] = React.useState({
    email: '',
    nationality: '',
    age_range: '',
    gender: '',
    religion: '',
    base_currency: 'MYR',
  });

  React.useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/v1/profile');
        if (res.ok) {
          const json = await res.json();
          if (json.data) {
            setForm({
              email: json.data.email || '',
              nationality: json.data.nationality || '',
              age_range: json.data.ageRange || '',
              gender: json.data.gender || '',
              religion: json.data.religion || '',
              base_currency: json.data.baseCurrency || 'MYR',
            });
          }
        }
      } catch {
        // Ignore
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch('/api/v1/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setMsg('Profile updated successfully!');
      } else {
        setMsg('Failed to update profile.');
      }
    } catch {
      setMsg('Error saving profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading settings..." />;

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <h1 className="text-xl font-extrabold text-ink">Profile Preferences</h1>
      <Card variant="surface" className="p-6">
        {msg && (
          <div className="mb-4 p-3 bg-lilac/40 text-primary text-xs font-semibold rounded-xl">
            {msg}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          {form.email && (
            <Input
              label="Account Email"
              value={form.email}
              disabled
              className="bg-lilac/10 text-ink/70 cursor-not-allowed"
            />
          )}
          <Input
            label="Base Currency"
            value={form.base_currency}
            onChange={(e) => setForm({ ...form, base_currency: e.target.value.toUpperCase() })}
          />
          <Input
            label="Nationality"
            value={form.nationality}
            onChange={(e) => setForm({ ...form, nationality: e.target.value })}
            placeholder="Optional"
          />
          <Input
            label="Age Range"
            value={form.age_range}
            onChange={(e) => setForm({ ...form, age_range: e.target.value })}
            placeholder="Optional"
          />
          <Input
            label="Dietary / Religion Preference"
            value={form.religion}
            onChange={(e) => setForm({ ...form, religion: e.target.value })}
            placeholder="e.g. Halal preference"
          />
          <Button type="submit" isLoading={saving} className="w-full">
            Save Preferences
          </Button>
        </form>
      </Card>
    </div>
  );
}
