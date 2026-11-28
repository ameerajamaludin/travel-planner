'use client';

import React from 'react';

/** Initial browser/PWA launch artwork; intentionally absent at desktop widths. */
export function AppSplashScreen() {
  const [isExiting, setIsExiting] = React.useState(false);
  const [isMounted, setIsMounted] = React.useState(true);

  React.useEffect(() => {
    const dismiss = () => {
      window.requestAnimationFrame(() => setIsExiting(true));
    };

    if (document.readyState === 'complete') {
      dismiss();
    } else {
      window.addEventListener('load', dismiss, { once: true });
    }

    return () => window.removeEventListener('load', dismiss);
  }, []);

  if (!isMounted) return null;

  return (
    <div
      aria-hidden="true"
      onTransitionEnd={() => {
        if (isExiting) setIsMounted(false);
      }}
      className={`fixed inset-0 z-[100] flex h-[100dvh] w-screen overflow-hidden bg-canvas p-0 transition-opacity duration-[250ms] ease-out lg:hidden ${isExiting ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
    >
      <img
        src="/brand/splash-screen-mobile.png"
        alt=""
        className="h-[100dvh] w-screen object-contain sm:hidden"
      />
      <img
        src="/brand/splash-screen-tablet.png"
        alt=""
        className="hidden h-[100dvh] w-screen object-contain sm:block lg:hidden"
      />
    </div>
  );
}