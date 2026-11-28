'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Key, ShieldCheck, Trash2 } from 'lucide-react';

export default function AiSettingsPage() {
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [hasKey, setHasKey] = React.useState(false);
  const [apiKey, setApiKey] = React.useState('');
  const [model, setModel] = React.useState('gemini-3.6-flash');
  const [msg, setMsg] = React.useState<string | null>(null);

  React.useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/v1/settings/ai/key');
        if (res.ok) {
          const json = await res.json();
          if (json.data?.hasKey) {
            setHasKey(true);
            setModel(json.data.model || 'gemini-3.6-flash');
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

  const handleSaveKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch('/api/v1/settings/ai/key', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey, model }),
      });
      if (res.ok) {
        setHasKey(true);
        setApiKey('');
        setMsg('Gemini API key encrypted and saved successfully!');
      } else {
        setMsg('Failed to save API key.');
      }
    } catch {
      setMsg('Error saving key.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveKey = async () => {
    try {
      const res = await fetch('/api/v1/settings/ai/key', { method: 'DELETE' });
      if (res.ok) {
        setHasKey(false);
        setMsg('API key removed.');
      }
    } catch {
      // Ignore
    }
  };

  if (loading) return <LoadingSpinner label="Loading AI settings..." />;

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <h1 className="text-xl font-extrabold text-ink">AI Settings (Bring Your Own Key)</h1>

      <Card variant="surface" className="p-6 space-y-4">
        <div className="flex items-center space-x-3 text-emerald-600 bg-emerald-50 p-3 rounded-xl">
          <ShieldCheck size={20} />
          <p className="text-xs font-semibold">
            Keys are encrypted using server-side AES-256-GCM. Never exposed to browser clients.
          </p>
        </div>

        {msg && <div className="p-3 bg-lilac/40 text-primary text-xs font-semibold rounded-xl">{msg}</div>}

        {hasKey ? (
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between bg-frosted p-3 rounded-xl">
              <div>
                <p className="text-xs font-bold text-ink">Active Gemini Key Connected</p>
                <p className="text-[10px] text-ink/60">Model: {model}</p>
              </div>
              <Button variant="danger" size="sm" onClick={handleRemoveKey}>
                <Trash2 size={14} className="mr-1" /> Remove
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSaveKey} className="space-y-4">
            <Input
              label="Google Gemini API Key"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AIzaSy..."
              required
            />

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Model Selection</label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-lilac/60 bg-surface"
              >
                <option value="gemini-3.6-flash">Gemini 3.6 Flash (Preferred)</option>
                <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
                <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
              </select>
            </div>

            <Button type="submit" isLoading={saving} className="w-full">
              <Key size={16} className="mr-2" /> Encrypt & Save Key
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
