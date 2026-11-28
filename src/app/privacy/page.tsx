import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { APP_NAME } from '@/lib/constants/branding';

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-canvas text-ink p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <Link href="/" className="text-sm text-primary font-bold hover:underline">
          ← Back to {APP_NAME}
        </Link>
      </div>

      <Card variant="surface" className="p-8 space-y-6">
        <h1 className="text-3xl font-extrabold text-ink">Privacy Policy & Data Security</h1>

        <section className="space-y-3 text-sm leading-relaxed text-ink/80">
          <h2 className="text-lg font-bold text-ink">1. Data Ownership & Isolation</h2>
          <p>
            {APP_NAME} uses PostgreSQL Row Level Security (RLS). All trips, itineraries, budget details, and uploaded documents are strictly scoped to your authenticated account ID. No other user can access your private trip data.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-ink/80">
          <h2 className="text-lg font-bold text-ink">2. BYOK Encryption (Bring Your Own Key)</h2>
          <p>
            When you provide your Google Gemini API key, it is encrypted server-side using AES-256-GCM before storage. Your API key is never exposed to client browsers or sent in public network requests.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-ink/80">
          <h2 className="text-lg font-bold text-ink">3. Private PDF Storage</h2>
          <p>
            Uploaded booking documents are saved in isolated Supabase storage buckets. Files are accessible only via short-lived signed URLs generated specifically for your session.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-ink/80">
          <h2 className="text-lg font-bold text-ink">4. Account Deletion</h2>
          <p>
            You can permanently delete your account and all associated trip data at any time under Account Settings.
          </p>
        </section>
      </Card>
    </main>
  );
}
