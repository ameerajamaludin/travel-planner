import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { WinterBackground } from '@/components/brand/WinterBackground';
import { APP_NAME, APP_TAGLINE } from '@/lib/constants/branding';

export default function LandingPage() {
  return (
    <WinterBackground className="flex flex-col min-h-screen">
      {/* Top Header */}
      <header className="p-4 flex justify-between items-center max-w-5xl mx-auto w-full">
        <Link href="/">
          <Image
            src="/brand/wordmark.svg"
            alt={APP_NAME}
            width={140}
            height={38}
            className="h-9 w-auto"
            priority
          />
        </Link>
        <Link
          href="/login"
          className="bg-primary text-white font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-[#5E43BE] transition-colors shadow-sm"
        >
          Sign In
        </Link>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center p-6 max-w-3xl mx-auto">
        <div className="mb-6">
          <Image
            src="/brand/logo-stacked.svg"
            alt={`${APP_NAME} logo`}
            width={240}
            height={180}
            className="w-48 sm:w-60 h-auto mx-auto"
            priority
          />
        </div>

        <h1 aria-label={APP_TAGLINE} className="text-3xl sm:text-5xl font-extrabold text-ink tracking-tight mb-4 leading-tight">
          Little adventures. <br className="hidden sm:inline" />
          <span className="text-primary">Big memories.</span>
        </h1>

        <p className="text-base sm:text-lg text-ink/80 mb-8 max-w-xl leading-relaxed">
          Plan your South Korea winter trip with ease. Manage budget allocations, private bookings, and structured itineraries with your co-pilot Dubu.
        </p>

        <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
          <Link
            href="/login"
            className="bg-primary text-white font-bold text-base px-8 py-3.5 rounded-2xl shadow-lg hover:bg-[#5E43BE] transition-all min-h-touch flex items-center justify-center"
          >
            Start Planning
          </Link>
          <Link
            href="/privacy"
            className="bg-surface text-ink font-semibold text-base px-6 py-3.5 rounded-2xl border border-lilac hover:bg-lilac/20 transition-all min-h-touch flex items-center justify-center"
          >
            Privacy & Security
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-4 text-center text-xs text-ink/50 border-t border-lilac/30">
        © 2026 {APP_NAME}. Private personal planner. Winter hybrid visuals.
      </footer>
    </WinterBackground>
  );
}

