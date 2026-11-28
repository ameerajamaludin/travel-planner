'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Sparkles, RefreshCw } from 'lucide-react';
import { APP_NAME } from '@/lib/constants/branding';

export const ServiceWorkerRegister: React.FC = () => {
  const [showUpdate, setShowUpdate] = React.useState(false);
  const [waitingWorker, setWaitingWorker] = React.useState<ServiceWorker | null>(null);

  React.useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    // Disable service worker in development mode and clean up any existing dev registrations
    if (process.env.NODE_ENV !== 'production') {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          registration.unregister().catch(() => {});
        }
      });
      return;
    }

    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        if (reg.waiting) {
          setWaitingWorker(reg.waiting);
          setShowUpdate(true);
        }

        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                setWaitingWorker(newWorker);
                setShowUpdate(true);
              }
            });
          }
        });
      })
      .catch(() => {
        // Ignore registration failures
      });

    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!refreshing) {
        refreshing = true;
        window.location.reload();
      }
    });
  }, []);

  const handleUpdate = () => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    }
    setShowUpdate(false);
  };

  if (!showUpdate) return null;

  return (
    <div className="fixed bottom-16 right-4 left-4 sm:left-auto sm:w-80 z-50 animate-bounce">
      <Card variant="surface" className="p-4 shadow-2xl border-2 border-primary space-y-2 bg-surface">
        <div className="flex items-center space-x-2 text-primary">
          <Sparkles size={18} />
          <h3 className="font-extrabold text-xs text-ink">A little {APP_NAME} update!</h3>
        </div>
        <p className="text-xs text-ink/70">
          A newer version of {APP_NAME} is ready. Click update to load the latest features.
        </p>
        <div className="pt-1 flex justify-end space-x-2">
          <Button size="sm" variant="ghost" onClick={() => setShowUpdate(false)}>
            Later
          </Button>
          <Button size="sm" onClick={handleUpdate}>
            <RefreshCw size={14} className="mr-1" /> Update Now
          </Button>
        </div>
      </Card>
    </div>
  );
};
