'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';
import { APP_NAME } from '@/lib/constants/branding';

export default function LoginPage() {
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const oauthInFlightRef = React.useRef(false);

  React.useEffect(() => {
    if (new URLSearchParams(window.location.search).get('error') === 'auth_failed') {
      setErrorMsg('Google sign-in could not be completed. Please try again.');
    }
  }, []);

  const handleGoogleLogin = async () => {
    if (oauthInFlightRef.current) return;

    oauthInFlightRef.current = true;
    try {
      setLoading(true);
      setErrorMsg(null);
      const supabase = createClient();
      const origin = window.location.origin;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${origin}/auth/callback`,
        },
      });

      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
        oauthInFlightRef.current = false;
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Login failed');
      setLoading(false);
      oauthInFlightRef.current = false;
    }
  };

  return (
    <>
      <main className="grid h-[calc(100svh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] w-full min-w-0 grid-rows-[minmax(0,3fr)_minmax(272px,2fr)] bg-canvas md:hidden">
        <section className="relative min-h-0 overflow-hidden" aria-label="Winter travel illustration">
          <Image
            src="/brand/login-cover-mobile.png"
            alt=""
            fill
            className="object-cover object-center"
            priority
          />
        </section>

        <section className="relative z-10 min-h-0 min-w-0 overflow-y-auto rounded-t-[28px] bg-surface px-4 py-4">
          <div className="mx-auto flex min-h-full w-full min-w-0 max-w-sm flex-col items-center justify-center text-center">
            <Image
              src="/brand/wordmark.svg"
              alt={APP_NAME}
              width={180}
              height={50}
              className="h-auto w-28 shrink-0"
              priority
            />

            <h1 className="mt-2 font-heading text-[26px] font-extrabold leading-[1.2] text-ink">
              Welcome to your next adventure.
            </h1>
            <p className="mt-2.5 max-w-[280px] text-sm leading-relaxed text-ink/75">
              Plan your trip and keep every detail together with Dubu.
            </p>

            {errorMsg && (
              <div className="mt-4 w-full rounded-xl border border-red-200 bg-red-50 p-3 text-left text-xs font-medium text-red-600">
                {errorMsg}
              </div>
            )}

            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="mt-6 flex h-12 w-full shrink-0 items-center justify-center gap-3 rounded-full border border-ink/35 bg-surface px-4 text-sm font-bold text-ink transition-colors hover:bg-lilac/20 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-60"
            >
              {loading ? (
                <svg className="h-5 w-5 animate-spin text-primary" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <GoogleIcon />
              )}
              <span>{loading ? 'Connecting to Google...' : 'Continue with Google'}</span>
            </button>

            <p className="mt-3 text-[11px] leading-relaxed text-ink/65">
              By signing in, you agree to isolated personal storage. Your private trip data remains strictly yours.
            </p>
            <Link href="/privacy" className="mt-2 text-xs font-semibold text-primary hover:underline">
              Privacy Policy & Data Security
            </Link>
          </div>
        </section>
      </main>

      <main className="hidden h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] w-full min-w-0 grid-rows-[minmax(0,55fr)_minmax(0,45fr)] overflow-hidden bg-surface md:grid lg:hidden landscape:grid-cols-2 landscape:grid-rows-1">
        <section className="relative min-h-0 min-w-0 overflow-hidden" aria-label="Winter travel illustration">
          <Image
            src="/brand/login-cover-desktop.png"
            alt=""
            fill
            className="object-cover object-center landscape:hidden"
            priority
          />
          <Image
            src="/brand/login-cover-tablet.png"
            alt=""
            fill
            className="hidden object-cover object-center landscape:block"
            priority
          />
        </section>

        <section className="flex min-h-0 min-w-0 items-center justify-center overflow-y-auto rounded-t-[28px] bg-surface px-8 py-8 landscape:rounded-none">
          <LoginContent loading={loading} errorMsg={errorMsg} onGoogleLogin={handleGoogleLogin} />
        </section>
      </main>

      <main className="hidden min-h-screen w-full items-center justify-center bg-lilac/60 p-12 lg:flex">
        <div className="grid h-[min(720px,calc(100dvh-96px))] min-h-[560px] w-full max-w-[1120px] min-w-0 grid-cols-[48fr_52fr] overflow-hidden rounded-[24px]">
        <section className="relative min-w-0 overflow-hidden" aria-label="Winter travel illustration">
          <Image
            src="/brand/login-cover-tablet.png"
            alt=""
            fill
            className="object-cover object-center"
            priority
          />
        </section>

        <section className="flex min-w-0 items-center justify-center bg-surface px-12 py-12">
          <LoginContent loading={loading} errorMsg={errorMsg} onGoogleLogin={handleGoogleLogin} />
        </section>
        </div>
      </main>
    </>
  );
}

function LoginContent({
  loading,
  errorMsg,
  onGoogleLogin,
}: {
  loading: boolean;
  errorMsg: string | null;
  onGoogleLogin: () => void;
}) {
  return (
    <div className="w-full max-w-[400px] text-center">
      <Image
        src="/brand/wordmark.svg"
        alt={APP_NAME}
        width={180}
        height={50}
        className="mx-auto h-auto w-40"
        priority
      />

      <h1 className="mt-5 font-heading text-[32px] font-extrabold leading-tight text-ink lg:text-[36px]">
        Welcome to your next adventure.
      </h1>
      <p className="mt-2.5 text-base leading-relaxed text-ink/75">
        Plan your trip and keep every detail together with Dubu.
      </p>

      {errorMsg && (
        <div className="mt-6 w-full rounded-xl border border-red-200 bg-red-50 p-3 text-left text-xs font-medium text-red-600">
          {errorMsg}
        </div>
      )}

      <button
        onClick={onGoogleLogin}
        disabled={loading}
        className="mt-6 flex h-12 w-full items-center justify-center gap-3 rounded-full border border-ink/35 bg-surface px-4 text-sm font-bold text-ink transition-colors hover:bg-lilac/20 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-60"
      >
        {loading ? (
          <svg className="h-5 w-5 animate-spin text-primary" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        ) : (
          <GoogleIcon />
        )}
        <span>{loading ? 'Connecting to Google...' : 'Continue with Google'}</span>
      </button>

      <p className="mt-5 text-xs leading-relaxed text-ink/65">
        By signing in, you agree to isolated personal storage. Your private trip data remains strictly yours.
      </p>
      <Link href="/privacy" className="mt-3 inline-flex text-xs font-semibold text-primary hover:underline">
        Privacy Policy & Data Security
      </Link>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
    </svg>
  );
}


