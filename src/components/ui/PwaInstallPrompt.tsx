'use client';

import React from 'react';
import Image from 'next/image';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Download, Share, PlusSquare, X } from 'lucide-react';
import { APP_NAME, APP_PWA_INSTALL_LABEL } from '@/lib/constants/branding';

interface PwaInstallPromptProps {
  presentation?: 'button' | 'menu-item';
  onActivate?: () => void;
}

export const PwaInstallPrompt: React.FC<PwaInstallPromptProps> = ({
  presentation = 'button',
  onActivate,
}) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [deferredPrompt, setDeferredPrompt] = React.useState<any>(null);
  const [isStandalone, setIsStandalone] = React.useState(false);
  const [isIos, setIsIos] = React.useState(false);
  const [showModal, setShowModal] = React.useState(false);

  React.useEffect(() => {
    // Detect standalone display mode
    if (typeof window !== 'undefined') {
      const isStandaloneMode =
        window.matchMedia('(display-mode: standalone)').matches ||
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (window.navigator as any).standalone === true;

      setIsStandalone(isStandaloneMode);

      // Detect iOS
      const userAgent = window.navigator.userAgent.toLowerCase();
      const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
      setIsIos(isIosDevice);

      // Capture Chromium beforeinstallprompt event
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const handleBeforeInstallPrompt = (e: any) => {
        e.preventDefault();
        setDeferredPrompt(e);
      };

      window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

      return () => {
        window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      };
    }
  }, []);

  if (isStandalone) {
    return null; // Already installed as PWA
  }

  const handleInstallClick = async () => {
    onActivate?.();
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else {
      setShowModal(true);
    }
  };

  return (
    <>
      {/* Install Button in UI */}
      <button
        type="button"
        onClick={handleInstallClick}
        className={
          presentation === 'menu-item'
            ? 'flex min-h-[44px] w-full items-center space-x-2.5 rounded-xl px-3 py-2 text-left text-xs font-bold text-ink transition-colors hover:bg-frosted active:bg-lilac/30'
            : 'flex min-h-[44px] items-center space-x-1.5 rounded-xl bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary transition-colors hover:bg-primary/20'
        }
        title={APP_PWA_INSTALL_LABEL}
      >
        <Download size={presentation === 'menu-item' ? 16 : 14} className="flex-shrink-0 text-primary" />
        <span>Install App</span>
      </button>

      {/* Installation Guide Modal for iOS / Browser Guidance */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/50 backdrop-blur-sm">
          <Card variant="surface" className="max-w-sm w-full p-6 relative space-y-4 shadow-2xl">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-3 p-1 text-ink/50 hover:text-ink rounded-lg"
            >
              <X size={18} />
            </button>

            <div className="flex items-center space-x-3">
              <Image
                src="/icons/icon-192.png"
                alt={`${APP_NAME} icon`}
                width={48}
                height={48}
                className="w-12 h-12 rounded-xl shadow-sm"
              />
              <div>
                <h3 className="font-extrabold text-base text-ink">Install {APP_NAME}</h3>
                <p className="text-xs text-ink/60">Add to Home Screen for fast app launch</p>
              </div>
            </div>

            {isIos ? (
              <div className="space-y-2 bg-frosted p-3.5 rounded-xl border border-lilac text-xs text-ink/80 leading-relaxed">
                <p className="font-bold text-ink flex items-center">
                  <Share size={14} className="mr-1.5 text-primary" /> iOS Installation:
                </p>
                <ol className="list-decimal list-inside space-y-1 pl-1">
                  <li>Tap the <strong>Share</strong> button in Safari toolbar</li>
                  <li>Scroll down and tap <strong className="inline-flex items-center"><PlusSquare size={12} className="mx-1" /> Add to Home Screen</strong></li>
                  <li>Tap <strong>Add</strong> in top right corner</li>
                </ol>
              </div>
            ) : (
              <div className="space-y-2 bg-frosted p-3.5 rounded-xl border border-lilac text-xs text-ink/80 leading-relaxed">
                <p className="font-bold text-ink">Chrome / Android Installation:</p>
                <p>Tap your browser menu (⋮) and select <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.</p>
              </div>
            )}

            <Button onClick={() => setShowModal(false)} className="w-full">
              Got It
            </Button>
          </Card>
        </div>
      )}
    </>
  );
};
