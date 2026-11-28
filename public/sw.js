const CACHE_SHELL_NAME = 'xmas-trip-shell-v3';
const CACHE_ASSET_NAME = 'xmas-trip-assets-v3';

const SHELL_ASSETS = [
  '/',
  '/offline',
  '/manifest.json',
  '/icons/favicon.svg',
  '/icons/apple-touch-icon.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/brand/wordmark.svg',
  '/brand/logo-horizontal.svg',
  '/brand/logo-stacked.svg',
  '/brand/splash-screen-mobile.png',
  '/brand/splash-screen-tablet.png',
  '/mascots/dubu/dubu-avatar.svg',
];

const VISUAL_ASSETS = [
  '/mascots/dubu/dubu-welcome.png',
  '/mascots/dubu/dubu-thinking.png',
  '/mascots/dubu/dubu-happy.png',
  '/mascots/dubu/dubu-exploring.png',
  '/mascots/dubu/dubu-celebrating.png',
  '/mascots/dubu/dubu-offline.png',
  '/mascots/dubu/dubu-standing.png',
  '/mascots/dubu/dubu-with-luggage.png',
  '/mascots/dubu/dubu-snowman.png',
  '/brand/welcome-cover.webp',
  '/illustrations/onboarding/onboarding-welcome.webp',
  '/illustrations/onboarding/onboarding-ai.webp',
  '/illustrations/onboarding/onboarding-trip.webp',
  '/illustrations/onboarding/onboarding-budget.webp',
  '/illustrations/onboarding/onboarding-ready.webp',
  '/illustrations/features/feature-budget.svg',
  '/illustrations/features/feature-bookings.svg',
  '/illustrations/features/feature-packing.svg',
  '/illustrations/features/feature-itinerary.svg',
  '/illustrations/features/feature-map.svg',
  '/illustrations/features/feature-wishlist.svg',
  '/illustrations/features/feature-ai.svg',
  '/illustrations/features/feature-currency.svg',
  '/illustrations/features/feature-offline.svg',
  '/illustrations/features/feature-profile.svg',
  '/illustrations/states/empty-trips.png',
  '/illustrations/states/empty-itinerary.png',
  '/illustrations/states/empty-bookings.png',
  '/illustrations/states/empty-budget.png',
  '/illustrations/states/empty-packing.png',
  '/illustrations/states/empty-research.png',
  '/illustrations/states/error-connection.png',
  '/illustrations/states/error-ai.png',
  '/images/collections/collection-food.webp',
  '/images/collections/collection-cafes.webp',
  '/images/collections/collection-winterwear.webp',
  '/images/collections/collection-beauty.webp',
  '/images/collections/collection-snow.webp',
  '/images/collections/collection-culture.webp',
  '/images/collections/collection-shopping.webp',
  '/images/collections/collection-christmas.webp',
  '/images/winter/mobile/seoul-winter-skyline.webp',
  '/images/winter/mobile/pyeongchang-snow-forest.webp',
  '/images/winter/mobile/gyeongbokgung-winter.webp',
  '/images/winter/mobile/seoul-christmas-lights.webp',
  '/images/winter/mobile/bukchon-snowy-hanok.webp',
  '/images/winter/mobile/cozy-korean-cafe.webp',
  '/images/winter/mobile/winter-shopping-street.webp',
  '/images/winter/mobile/snow-resort-mountains.webp',
  '/images/winter/mobile/seoul-winter-night.webp',
  '/images/winter/mobile/korea-train-window.webp',
  '/images/winter/mobile/winter-sunset.webp',
  '/images/winter/mobile/winter-clouds.webp',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(CACHE_SHELL_NAME).then((cache) => cache.addAll(SHELL_ASSETS)),
      caches.open(CACHE_ASSET_NAME).then((cache) => cache.addAll(VISUAL_ASSETS)),
    ])
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  const allowedCaches = [CACHE_SHELL_NAME, CACHE_ASSET_NAME];
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => !allowedCaches.includes(key)).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  if (
    event.request.method !== 'GET' ||
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/auth/') ||
    url.hostname.includes('supabase.co') ||
    url.hostname.includes('googleapis.com')
  ) {
    return;
  }

  if (
    url.pathname.startsWith('/brand/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/mascots/') ||
    url.pathname.startsWith('/illustrations/') ||
    url.pathname.startsWith('/images/') ||
    url.pathname.startsWith('/decorations/')
  ) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((res) => {
          if (res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_ASSET_NAME).then((cache) => cache.put(event.request, clone));
          }
          return res;
        });
      })
    );
    return;
  }

  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_SHELL_NAME).then((cache) => cache.put(event.request, clone));
          }
          return res;
        })
        .catch(() => {
          return caches.match(event.request);
        })
    );
    return;
  }

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_SHELL_NAME).then((cache) => cache.put(event.request, clone));
          }
          return res;
        })
        .catch(() => {
          return caches.match(event.request).then((cached) => {
            if (cached) return cached;
            return caches.match('/offline').then((fallback) => fallback || caches.match('/'));
          });
        })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((res) => {
        if (res.status === 200 && url.origin === location.origin) {
          const clone = res.clone();
          caches.open(CACHE_SHELL_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      });
    })
  );
});

