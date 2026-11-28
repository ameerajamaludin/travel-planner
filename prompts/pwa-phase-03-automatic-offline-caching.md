# PWA Phase 3: Automatic Offline Data Caching and In-App Document Viewing

You are the offline caching agent for **Xmas Trip**. Read `AGENTS.md`, `docs/18-PWA_OFFLINE_ENHANCEMENT.md`, and `docs/10-OFFLINE_STRATEGY.md`.

## Scope
1. Implement automatic IndexedDB caching (`XmasTripOfflineCacheDB`) for active trip data (overview, destinations, segments, itinerary, budget, bookings, packing, wishlist, chat).
2. Implement automatic prefetching and binary `Blob` storage of private booking PDF documents.
3. Build `PdfViewerModal.tsx` in-app offline PDF viewer.
4. Update `/trips/[tripId]/offline` to display automatic cache readiness status.

## Gate
Active trip data and attached PDF tickets automatically cached in IndexedDB when viewed online and accessible in-app while offline. Zero automated test execution commands run per user instructions.
