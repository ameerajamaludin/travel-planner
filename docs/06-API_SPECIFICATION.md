# API contracts
Base `/api/v1`; authenticated session cookie; same-origin mutation protection; JSON unless streaming/download. Derive owner from session. All trip paths scoped to `/trips/{tripId}` (T below). Validate Zod, bound payloads, paginate list endpoints (cursor, limit <=100). Response `{data, revision?}` or `{error:{code,message,requestId,fieldErrors?}}`. 400 invalid, 401 unauthenticated, 404 inaccessible/missing, 409 stale/conflict, 413 size, 429 throttle, 502 upstream failure. Never echo secrets.

| Method/path | Request → result |
|---|---|
| GET/PATCH /profile | optional demographics/preferences + revision → confirmed profile |
| POST /onboarding/chat | message, draftId → response + unconfirmed draft |
| POST /onboarding/confirm | reviewed profile/trip draft + revision → created/updated records |
| GET/POST /trips | cursor or trip fields → list/new trip |
| GET/PATCH/DELETE T | trip patch + expectedRevision → trip/deletion result |
| POST T/archive | expectedRevision → archived trip |
| POST T/duplicate | selected modules, new name/dates → new draft, no PDFs/confirmed bookings by default |
| GET/POST T/destinations; PATCH/DELETE T/destinations/{id} | name/dates/order → record |
| GET/POST T/segments; PATCH/DELETE T/segments/{id} | local times/zones/booking link → record |
| GET T/budget | totals, categories, items, unknown flags |
| POST/PATCH/DELETE T/budget/categories[/{id}] | name,target,bucket,order,revision → category |
| POST/PATCH/DELETE T/budget/items[/{id}] | category,title,quantity,unit amount,currency,status,revision → item/totals |
| PATCH T/exchange-rate | positive decimal string, expectedRevision → recalculated totals |
| GET/POST T/bookings; PATCH/DELETE T/bookings/{id} | discriminated booking details → record |
| POST T/documents/init | name,size,mime,bookingId? → documentId, authorized upload path/token |
| POST T/documents/{id}/complete | verify stored file → ready status |
| GET T/documents/{id}/download | short-lived URL after owner check |
| DELETE T/documents/{id} | cleanup → status |
| POST T/documents/{id}/extract | explicit consent, model → draft/evidence |
| POST T/extractions/{id}/confirm | reviewed fields + revision → confirmed booking |
| GET T/itinerary | optional date range → days/activities |
| POST/PATCH/DELETE T/itinerary/activities[/{id}] | day,time,place,links,revision → activity |
| POST T/itinerary/reorder | ordered IDs, revision → updated order |
| GET/POST T/packing/categories; PATCH/DELETE .../{id} | name/order → record |
| GET/POST T/packing/items; PATCH/DELETE .../{id} | title,quantity,packed,links → record |
| GET/POST T/research/collections; PATCH/DELETE .../{id} | name/order → record (legacy endpoint preserved) |
| GET/POST T/research/items; PATCH/DELETE .../{id} | explicit save, source IDs or URL/notes → item (legacy endpoint preserved) |
| POST T/research/refresh | item/run ID, mode → new evidence, no silent domain changes |
| GET T/chat | paginated messages + pending actions |
| POST T/chat | message, mode, clientRequestId → SSE events |
| POST T/actions/{id}/approve | proposal version, idempotency key → applied result |
| POST T/actions/{id}/reject | proposal version → rejected |
| POST T/actions/{id}/undo | expected revision → inverse proposal if safe |
| GET/PUT/DELETE /settings/ai/key | masked metadata; new key+model; remove → status |
| POST /settings/ai/test | candidate key/model or stored key → capability report |
| GET /settings/ai/models | compatible available models |
| GET /settings/ai/usage | date range → measured usage, estimated costs nullable |
| POST T/export/pdf | selected sections, includeSensitive=false → PDF response or authorized short-lived file |
| GET T/offline/manifest | selected item metadata, revisions, sizes → cache manifest |
| DELETE /account | explicit confirmation + recent auth → deletion status |

Notation `[/{id}]`: POST collection, PATCH/DELETE item. All mutations use expected revision where domain state changes. SSE events: `message_start`, `text_delta`, `structured_part`, `citation`, `proposal`, `usage`, `done`, `error`; each has requestId and sequence. Persist final assistant message, distinguish partial/cancelled; retry with same clientRequestId must not duplicate user message. Client abort best-effort; provider billing may continue. Simple spinner only, no invented search progress. Validate structured parts before rendering. No arbitrary HTML. Upload server verifies PDF signature, size, ownership, quota; reject unsupported files and clean orphan objects. Never trust MIME alone.
