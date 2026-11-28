'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { executeSignOut } from '@/lib/auth/sign-out';

export default function AccountSettingsPage() {
  const router = useRouter();
  const [deleting, setDeleting] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);

  const handleSignOut = async () => {
    await executeSignOut();
  };

  const handleDeleteAccount = async () => {
    try {
      setDeleting(true);
      const res = await fetch('/api/v1/account', { method: 'DELETE' });
      if (res.ok) {
        await executeSignOut();
      }
    } catch {
      // Ignore
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-4">
      <h1 className="text-xl font-extrabold text-ink">Account & Data Security</h1>

      <Card variant="surface" className="p-6 space-y-4">
        <h2 className="text-base font-bold text-ink">Active Session</h2>
        <p className="text-xs text-ink/70 leading-relaxed">
          Sign out of your active session on this device.
        </p>
        <Button variant="outline" size="sm" onClick={handleSignOut}>
          <LogOut size={16} className="mr-2" /> Sign Out
        </Button>
      </Card>

      <Card variant="surface" className="p-6 space-y-4 border-strawberry">
        <h2 className="text-base font-bold text-red-600">Delete Account & Data</h2>
        <p className="text-xs text-ink/70 leading-relaxed">
          This action will permanently delete all your trips, budgets, booking documents, and settings. This action cannot be undone.
        </p>

        {!confirmDelete ? (
          <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
            Request Account Deletion
          </Button>
        ) : (
          <div className="space-y-3 pt-2">
            <p className="text-xs font-bold text-red-600">Are you absolutely sure?</p>
            <div className="flex space-x-3">
              <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
                Cancel
              </Button>
              <Button variant="danger" size="sm" isLoading={deleting} onClick={handleDeleteAccount}>
                Yes, Permanently Delete My Account
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

