# Database specification (migration blueprint, not executable SQL)
All IDs UUID, created_at/updated_at timestamptz; owner_id references auth.users. Trip-scoped tables carry trip_id and owner_id; composite foreign keys enforce same owner/trip across links. Use cascade only for owned child records, restrict or set null for optional associations. Index owner_id, trip_id, date/order, FK columns. Enable RLS before exposing tables. Use generated database types.

| Table | Fields beyond common IDs | Constraints |
|---|---|---|
| profiles | user_id, nationality, age_range, gender, religion, base_currency, onboarding_state | user_id unique; optional demographics |
| travel_preferences | user_id, dietary JSON, allergies, pace, transport JSON, interests JSON, daily_start/end, spending_style | one per user; validate JSON |
| user_ai_credentials | user_id, ciphertext, nonce, tag, key_version, model, validated_at | one per user; private schema; no client SELECT |
| user_ai_settings | user_id, research_mode, token_limit | one per user |
| trips | name, start_date, end_date, base_currency, krw_per_base, rate_updated_at, additional_funds_minor, status, revision, preference_overrides JSON | rate positive or null; date order; funds nonnegative |
| trip_destinations | name_en, name_ko, arrival_date, departure_date, sort_order | Korea only; dates within trip where known |
| trip_segments | type, origin, destination, depart_local, depart_zone, arrive_local, arrive_zone, booking_id nullable | chronological instants when known |
| budget_categories | name, target_minor nullable, funding_bucket, sort_order | bucket baseline_prepaid or additional; target >=0 |
| budget_items | category_id, title, quantity, unit_amount_minor nullable, currency, payment_status, estimate_status, notes, sort_order | quantity positive; amount >=0; unique optional cost association via linked domain record |
| bookings | type, title, details JSON, payment_status, budget_item_id nullable, confirmation_status | type-specific schema; no duplicate cost record |
| booking_documents | booking_id nullable, object_path, filename, size_bytes, mime, upload_status | unique object_path, owner prefix |
| booking_extractions | document_id, extracted JSON, field_evidence JSON, status, model | draft/confirmed/discarded/failed |
| itinerary_days | local_date, title, notes | unique trip/date |
| itinerary_activities | day_id, title, name_ko, start_local, end_local, timezone, category, address, latitude, longitude, transport_notes, booking_id, budget_item_id, notes, sort_order, dietary_status | coordinates paired/ranged; end >= start; nullable unknowns |
| packing_categories | name, sort_order | trip scope |
| packing_items | category_id, title, quantity, priority, packed, purchase_required, budget_item_id, notes | quantity positive |
| research_collections | name, sort_order | trip scope |
| research_items | collection_id nullable, title, summary, url, language, verified_at, freshness_type, estimated_price JSON, notes | explicit user save; HTTPS links validated |
| research_runs | query_redacted, mode, languages_observed JSON, status, started_at, finished_at | temporary evidence retention subject to terms |
| research_sources | run_id, url, title, source_class, published_at nullable, retrieved_at, access_status, evidence JSON | preserve actual grounding metadata subject to terms |
| research_item_sources | item_id, source_id | unique pair, same trip |
| activity_sources | activity_id, source_id | unique pair, same trip |
| trip_chats | trip_id, summary, summary_through_message_id, summary_revision | unique trip_id |
| chat_messages | chat_id, role, content, structured_parts JSON, status, client_request_id | unique chat/request ID when set; pagination |
| ai_actions | chat_id nullable, operations JSON, server_diff JSON, base_trip_revision, base_profile_revision nullable, status, expires_at, applied_at, idempotency_key | pending/applied/rejected/stale/failed; unique idempotency |
| ai_usage | model, operation, input_tokens, output_tokens, grounded_calls, observed_queries, status, pricing_version nullable | no prompt text or secrets |

## Money semantics
Currency exponent MYR=2, KRW=0; use ISO exponent for other supported base currencies. Store unit amounts as integer minor units and quantity as decimal. Convert to base using positive manually set KRW per base unit; round once per line to base minor unit, sum integers. Unknown rates/amounts yield incomplete totals, never silently zero. Category allocation = max(target, detailed known item sum) if target set; otherwise item sum. Show target/item overage and unassigned target remainder. Baseline prepaid costs separate from additional funding; later prepaid items funded from additional remain additional. Total planned = baseline + additional allocation; available remainder = funds - additional allocation. Linked activity/booking/packing costs refer to budget item, not summed independently. Explicitly reconcile edits to linked records.

## Transactions and authorization
RLS SELECT/INSERT/UPDATE/DELETE policies compare owner to auth.uid(); INSERT/UPDATE WITH CHECK; parent ownership also enforced by composite FKs. Credentials private schema accessed only through server credential service. Storage policies require owner/trip path and matching document record; signed URLs short-lived. Proposal apply RPC/transaction locks trip and profile revision if applicable, checks pending/expiry/ownership/versions, validates operations, applies all or none, increments revisions, records applied result. Every manual mutation increments affected revision. No client can set proposal applied status directly. Account deletion removes storage and DB records with retryable cleanup. Test policies using two real test identities, not service-role bypass.

Migration sequence: profiles/trips → core children → budget/booking links → itinerary/packing/research → chat/actions/usage → policies/indexes/functions → storage policies. Resolve cyclic optional FKs after table creation. Never seed private sample in migrations.
