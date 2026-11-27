# Product requirements
Priority: all P0 below are MVP; P1 polish may follow functional gates before release. IDs are stable.

| ID | Requirement | Acceptance |
|---|---|---|
| AUTH-01 | Google OAuth, any Google account | Sign in/out; protected routes; users isolated |
| PROF-01 | AI conversational onboarding; manual fallback | Review/confirm optional demographics, preferences and trip draft; skip unknowns |
| TRIP-01 | Multiple Korea trips | Create/edit/archive/delete; switch active trip; destinations and segments CRUD; no cross-trip writes |
| BUD-01 | Allocation only | Category and sub-item CRUD/reorder; prepaid baseline separate; totals and overage shown |
| BUD-02 | Manual currency rate | MYR/KRW and other base currency as selected; positive rate, original amounts preserved |
| BOOK-01 | Booking wallet | Manual CRUD; private PDF upload, download, delete; flight/hotel/transport/tour/other |
| BOOK-02 | AI PDF extraction | Draft with unknowns null; review before saving; no payment inferred |
| ITIN-01 | Itinerary CRUD | Timeline/calendar/map synchronized; dates, time zones, costs, sources, notes, booking links |
| ITIN-02 | AI planning | Propose realistic itinerary, conflicts and alternatives; grouped approval |
| PDF-01 | Professional PDF | Select sections, readable Korean, print-friendly; omit sensitive refs by default |
| PACK-01 | Packing | Grouped checklist, quantities, priorities, progress, optional budget link |
| RES-01 | Saved research | Collections/list, URL/notes, explicit save only, convert to activity/budget/packing via review |
| AI-01 | BYOK | Test, replace, remove key; compatible model selector; manual app works without key |
| AI-02 | Persistent chat | One per trip, rolling summary, recent context, streaming or graceful fallback |
| AI-03 | Grounded research | Auto/Quick/Deep; three languages when relevant; English response, inline/expandable citations |
| AI-04 | Approval | Grouped proposals, stale check, transaction, idempotency, reject, reversible undo where safe |
| AI-05 | Usage | Personal token/call stats, estimated costs only with valid pricing; no admin dashboard |
| OFF-01 | Offline | Explicit itinerary and booking downloads; view only; cache purge on signout |
| UI-01 | Playful winter mobile | 320px+, five tabs, Dubu, image backgrounds, accessible motion |
| PRIV-01 | Private data | RLS, encrypted key, private PDFs, deletion, consent before AI document processing |

## Domain rules
Trip dates editable; Korea destinations only, international inbound/outbound segments allowed. Profile: nationality, optional age range/gender/religion, dietary restrictions, allergies, language, transport, pace, interests, spending style, daily schedule. Trip overrides profile preferences. Dates can be incomplete in drafts. Avoid coercive demographic questions.
Budget default categories: prepaid flights, prepaid accommodation, pre-trip winter purchases, Korea domestic transport, Korea food/drinks, attractions/activities, shopping/souvenirs, travel buffer. Categories editable. Track planned/confirmed estimates and payment state separately. Baseline prepaid amounts excluded from additional funding; later payments against additional funds remain charged against that funding (no actual transaction ledger). Unknown cost remains null and totals labeled incomplete. One authoritative cost item per expense concept. Category targets vs detailed item allocations: show unassigned category remainder; do not sum targets and items twice.
Bookings include international flights, accommodation, rail/bus, tours, attractions, connectivity, insurance, custom. PDF extraction optional. No actual booking execution.
Non-goals: social scraping, private groups, live FX, full offline editing, live route optimization, admin dashboard, global destinations, collaborative sharing.
