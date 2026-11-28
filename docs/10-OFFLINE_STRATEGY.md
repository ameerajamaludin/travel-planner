# Offline Strategy (Supabase-Backed PWA)

- **Primary Database**: Remote Supabase PostgreSQL Cloud database with RLS policies (`auth.uid() = owner_id`).
- **4th Navigation Tab Revamp**: The 4th tab in navigation is promoted to the **Offline Travel Hub** (`/trips/[tripId]/offline`). Legacy Research collections and saved wishlist data (`research_collections`, `research_items`) are preserved intact in Supabase and IndexedDB for backward data compatibility.
- **Automatic On-Device Cache**: IndexedDB via Dexie.js (`XmasTripOfflineCacheDB`) automatically caches active trip data, itineraries, packing checklist, bookings, and PDF binary Blobs whenever a trip is opened online.
- **Offline Travel Hub Capabilities**:
  - Offline Itinerary viewer with day-by-day activity timelines.
  - Offline Booking Wallet & PDF Viewer (`PdfViewerModal.tsx`) for tickets and reservations.
  - Offline Packing Checklist status and progress.
  - Cache management controls (manual cache refresh, cache purge, last sync timestamp, storage usage).
  - Rule-based Dubu travel assistant offline responses and chat history view.
- **Offline Mode Limits & V1 Exclusions**:
  - Read-only policy: Creation, modification, deletion, target edits, exchange-rate updates, and checkbox writes require internet connectivity.
  - Pending-mutation queues are excluded from the V1 release and reserved for future protocol phases.
  - Clear visual indicator (`OfflineIndicator` / `OfflineReadOnlyBanner`) notifies users when in offline mode.

