# Local Database Specification (Dexie.js / IndexedDB)

Primary local database: **`XmasTripDB`** managed via **Dexie.js v4**.
Repository interfaces decouple all UI components from IndexedDB implementation details.

| Store Table | Primary Key & Indexes | Description |
|---|---|---|
| `profiles` | `userId` | User profile & onboarding completion state |
| `trips` | `id, ownerId, status, createdAt` | Scoped trip records |
| `destinations` | `id, tripId, ownerId, sortOrder` | Korea destinations |
| `segments` | `id, tripId, ownerId, sortOrder` | Inbound/outbound transport segments |
| `budgetCategories` | `id, tripId, ownerId, sortOrder` | Budget categories & funding buckets |
| `budgetItems` | `id, tripId, categoryId, ownerId, sortOrder` | Allocated cost items |
| `bookings` | `id, tripId, ownerId, type, createdAt` | Booking wallet metadata |
| `bookingDocuments` | `id, tripId, bookingId, ownerId` | Private PDF metadata & binary Blobs (`blob`) |
| `itineraryDays` | `id, [tripId+localDate], tripId, ownerId` | Scheduled trip days |
| `itineraryActivities` | `id, dayId, tripId, ownerId, sortOrder` | Day activities |
| `packingCategories` | `id, tripId, ownerId, sortOrder` | Packing categories |
| `packingItems` | `id, categoryId, tripId, ownerId` | Packing items |
| `researchCollections` | `id, tripId, ownerId, sortOrder` | Wishlist collections |
| `researchItems` | `id, collectionId, tripId, ownerId, createdAt` | Saved research items |
| `chatMessages` | `id, chatId, tripId, ownerId, createdAt` | Dubu chat conversation messages |
| `aiActions` | `id, tripId, ownerId, status, idempotencyKey` | Pending & applied AI proposals |
| `aiCredentials` | `userId` | Encrypted BYOK Gemini credentials |

---

## Schema Versioning & Non-Destructive Migrations
- **Version 1**: Initial Dexie store setup.
- **Version 2**: Updated snake_case compound indexes for offline itinerary days and activities.
- **Upgrades**: Upgrades use `db.version(N).stores({...}).upgrade(tx => ...)` for non-destructive data preservation.
- **Research-to-Offline Module Safe Migration**: Database tables (`research_collections`, `research_items`) and IndexedDB stores (`cachedResearchCollections`, `cachedResearchItems`) are preserved intact. All user wishlist data and API schemas remain active for backward data compatibility while Tab 4 navigation is promoted to the Offline Travel Hub (`/trips/[tripId]/offline`).
- **Cascade Deletion**: Repositories implement transactional cascade deletion for trip children.


## Money semantics
Currency exponent MYR=2 and KRW=0. Persist the trip Cost allocation (`trips.additional_funds_minor`), category targets, and converted item values as integer MYR minor units; quantity remains decimal. Convert KRW with the positive manually saved KRW-per-MYR rate and round to MYR minor units before summing. Unknown item amounts or unavailable conversion rates make totals incomplete rather than silently contributing zero. Category allocation = `max(target, known item total)` when a target is set, otherwise the known item total; unassigned target remainder and item-over-target overage are derived separately. Baseline prepaid category allocations do not consume Cost allocation. Additional allocated = sum of Additional category allocations; Left to allocate = Cost allocation − Additional allocated; Total planned = Baseline prepaid + Additional allocated. Negative Left to allocate is valid and displayed as over allocated. The RM/₩ control changes the editing/display unit only; saves convert back to MYR minor units, so toggling currency does not create a second persisted amount.

## Transactions and authorization
RLS SELECT/INSERT/UPDATE/DELETE policies compare owner to auth.uid(); INSERT/UPDATE WITH CHECK; parent ownership also enforced by composite FKs. Credentials private schema accessed only through server credential service. Storage policies require owner/trip path and matching document record; signed URLs short-lived. Proposal apply RPC/transaction locks trip and profile revision if applicable, checks pending/expiry/ownership/versions, validates operations, applies all or none, increments revisions, records applied result. Every manual mutation increments affected revision. No client can set proposal applied status directly. Account deletion removes storage and DB records with retryable cleanup. Test policies using two real test identities, not service-role bypass.

Migration sequence: profiles/trips → core children → budget/booking links → itinerary/packing/research → chat/actions/usage → policies/indexes/functions → storage policies. Resolve cyclic optional FKs after table creation. Never seed private sample in migrations.
