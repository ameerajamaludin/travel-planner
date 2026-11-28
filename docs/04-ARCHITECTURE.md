# Architecture
Standalone, local-first Progressive Web App (PWA) hosted on Vercel. Next.js App Router, TypeScript strict, npm, Tailwind CSS, Dexie.js (IndexedDB) as primary database, official `@google/genai` SDK for BYOK online AI capabilities. One modular monolith; no Supabase runtime dependency.

All UI components interact through Repository Interfaces (`ITripRepository`, `IProfileRepository`, `IBudgetRepository`, `IBookingRepository`, `IItineraryRepository`, `IPackingRepository`, `IResearchRepository`) to decouple UI from storage.

```text
src/
├── app/                           # Next.js App Router (PWA routes)
│   ├── (app)/                     # Main app views (Trips, Overview, Budget, Bookings, Itinerary, Packing, Research, Chat, Offline)
│   └── api/v1/                    # Lightweight helper APIs & BYOK Gemini proxy
├── components/                    # Base UI, layout (5-tab bar, header, sidebar), brand & Dubu
├── features/                      # Domain logic & business rules
├── lib/
│   ├── db/                        # Dexie.js IndexedDB database & repositories
│   │   ├── dexie-db.ts            # XmasTripDB instance & schema versioning
│   │   └── repositories/          # Local repositories implementing Repository Interfaces
│   ├── ai/                        # Crypto BYOK service, tools registry, Gemini adapter
│   ├── money/                     # Deterministic integer minor unit calculator
│   ├── offline/                   # Backup & Restore (.json / .zip), Service Worker manager
│   └── pdf/                       # Print-friendly CJK PDF generator
└── types/                         # TypeScript domain entities & DTOs
```

Routes: `/`, `/login`, `/onboarding`, `/privacy`, `/trips`, `/settings/{profile,ai,account}`, `/trips/[tripId]/{overview,itinerary,budget,bookings,packing,offline,chat,research}`.
Client components use reactive Dexie `useLiveQuery` hooks for instant local UI updates. The 4th tab navigation directs users to `/offline` (Offline Travel Hub), while `/research` is preserved for backward data compatibility. Service worker (`public/sw.js`) pre-caches all static assets, HTML routes, fonts, and the **100 visual production assets** in `public/`.

