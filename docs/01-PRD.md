# Product requirements
Priority: all P0 below are MVP; P1 polish may follow functional gates before release. IDs are stable.

| ID | Requirement | Acceptance |
|---|---|---|
| AUTH-01 | Instant Access (No Mandatory Auth) | App launches directly to local trip manager; Google OAuth optional/removed |
| PROF-01 | Profile Onboarding & Local Preferences | Review/confirm optional demographics, preferences and trip draft in local storage |
| TRIP-01 | Multiple Korea Trips | Create/edit/archive/delete; switch active trip in Dexie.js store; destinations & segments CRUD |
| BUD-01 | Allocation Budget Engine | Online category/item management; separate Baseline prepaid and Additional funding buckets; category allocation is the greater of target and known item total; Cost allocation, allocated amount, left/over allocated amount, planned total and category overages are derived with integer minor-unit arithmetic |
| BUD-02 | Manual MYR/KRW Rate & Amount Controls | Save a positive KRW-per-MYR rate online; shared Itinerary `CurrencyAmountSlider` keeps slider/input synchronized, toggles RM/₩ display without changing the persisted MYR value, and auto-saves valid Budget pool/category targets after 500 ms or on control commit |
| BOOK-01 | Booking Wallet & PDF Storage | Manual CRUD; private PDF document binary Blobs stored locally in IndexedDB |
| BOOK-02 | AI PDF Extraction Review | Draft extractions with null unknowns; review before confirming to booking wallet |
| ITIN-01 | Itinerary CRUD | Timeline/calendar/map synchronized; dates, time zones, costs, sources, notes, booking links |
| ITIN-02 | AI Planning Proposals | Propose realistic itinerary, conflicts and alternatives; grouped approval |
| PDF-01 | Professional CJK PDF Export | Select sections, readable Korean (`Noto Sans KR`), print-friendly; omit sensitive refs by default |
| PACK-01 | Packing Checklist | Grouped checklist, quantities, priorities, progress bar, optional budget link |
| RES-01 | Saved Research Wishlist | Collections/list, URL/notes, explicit save only; table & API schemas retained for data backward compatibility while Tab 4 navigation is revamped to Offline Hub |
| AI-01 | BYOK Key Storage | Encrypted local storage; model selector; manual app works 100% without key |
| AI-02 | Persistent Chat | One chat per trip, rolling summary, recent context, online Gemini SSE or offline rule-based response |
| AI-03 | Grounded Research | Auto/Quick/Deep modes online; English response with citations; graceful offline notice |
| AI-04 | Grouped Proposals | Grouped proposals, stale revision check, atomic transaction, idempotency, reject |
| AI-05 | Personal AI Usage Stats | Measured token/call stats in local IndexedDB |
| OFF-01 | Offline Travel Hub | Promoted 4th navigation tab (`/trips/[tripId]/offline`); pre-cached app shell and assets; renders cached itinerary, tickets/PDF blobs, packing checklist offline; cache sync & maintenance controls |
| UI-01 | Playful Winter Mobile Shell | 320px+, five tabs (`Home`, `Plan`, `Budget`, `Offline`, `Dubu`), Dubu bear mascot, 100 production visual assets, accessible motion |
| PRIV-01 | Local Data Security | On-device IndexedDB storage isolation, encrypted BYOK keys, optional password-protected .zip backups |

## Domain rules
Trip dates editable; Korea destinations only, international inbound/outbound segments allowed.
Budget: Persist amounts as integer base-currency minor units. A category allocation is `max(target, known item total)` when a target exists, otherwise the known item total. Baseline prepaid is excluded from Cost allocation consumption. Additional allocated = sum of Additional category allocations; Left to allocate = Cost allocation − Additional allocated; Total planned = Baseline prepaid + Additional allocated. Negative Left to allocate is allowed and shown as an over-allocation warning. Budget writes require connectivity; no completed offline Budget mutation queue is claimed.
Bookings: Store metadata and binary PDF document Blobs directly in local IndexedDB.
Offline: Supabase remains authoritative. IndexedDB stores cached trip records and documents, while current offline interactions are read-only; do not claim full local CRUD or Budget mutation replay without implementation and device verification.

