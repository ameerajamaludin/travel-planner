'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { RefreshCw } from 'lucide-react';
import { APP_NAME } from '@/lib/constants/branding';

export default function PublicOfflinePage() {
  const handleTryAgain = () => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-4">
      <Card variant="surface" className="max-w-md w-full p-8 text-center space-y-4 shadow-2xl border-lilac">
        <Image
          src="/illustrations/states/error-connection.png"
          alt="A little offline moment"
          width={220}
          height={220}
          className="mx-auto w-52 h-52 object-contain"
          priority
        />

        <h1 className="text-xl sm:text-2xl font-extrabold text-ink">A little offline moment</h1>

        <p className="text-xs sm:text-sm text-ink/70 leading-relaxed">
          {APP_NAME} is still here with you. Reconnect to the internet to access your latest travel plans.
        </p>

        <div className="pt-2 flex flex-col space-y-2">
          <Button onClick={handleTryAgain} className="w-full">
            <RefreshCw size={16} className="mr-2" /> Try Again
          </Button>

          <Link href="/trips">
            <Button variant="ghost" size="sm" className="w-full">
              View Cached App Shell
            </Button>
          </Link>
        </div>

        <p className="text-[10px] text-ink/50 pt-2 border-t border-lilac/30">
          Application shell and visual production assets are cached offline. Full offline trip downloads active in Phase 3.
        </p>
      </Card>
    </div>
  );
}
