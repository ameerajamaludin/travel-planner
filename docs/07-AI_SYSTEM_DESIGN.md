# AI architecture
Single TypeScript orchestrator, official @google/genai adapter; no LangChain/CrewAI/MCP/vector DB. Provider interface: chat, research, extractDocument, generateStructured, listModels, testCredentials. Configurable compatible Gemini model; preferred gemini-3.6-flash only if available. No silent upgrade. BYOK encrypted server-side. Manual fallback.

Flow: authenticate → trip ownership → rate/concurrency guard → load key → context builder → route intent → bounded model/tool loop → optional grounded research call → validate response → save chat/evidence (subject to terms) → display text/cards/proposals. Grounding and structured/function calls may require separate requests; spike before implementation. One persistent conversation per trip, recent 12 messages subject to token budget + rolling 1–2k token summary, current DB facts override history. Initial ordinary input target 16k, output 4096; task-specific caps. Summary is not profile truth. No other trip context by default.

| Mode | Model calls target | Grounded calls target |
|---|---|---|
| Quick | 1–2 | 0–1 |
| Auto | 1–4 | 0–2 |
| Deep | 3–8 | 1–3 |
These are app limits/targets, not internal Google search counts or billing guarantees. Enforce hard per-request cap, deadline and cancellation. Retry malformed structured output once within budget. Reuse suitable research only when permitted and current; manual refresh. No automatic scheduled research. Personal usage statistics; costs nullable if pricing unknown; show provider billing disclaimer.

## Tool registry contracts
Context injected server-side: authenticated owner, active trip, allowed capabilities, request ID. All args validated; no owner ID or raw SQL. Read tools return bounded DTOs, no credentials or unnecessary document identifiers.
| Tool | Args | Result |
|---|---|---|
| get_user_profile | none | confirmed demographics/preferences |
| get_travel_preferences | none | effective trip preferences |
| get_trip_summary | none | dates/destinations/revision |
| get_trip_segments | none | travel movements |
| get_budget_summary | none | deterministic totals/unknowns |
| get_budget_items | categoryId? | bounded items |
| get_bookings | type?, dateRange? | redacted details |
| get_itinerary | startDate?, endDate? | days/activities |
| get_packing_list | categoryId? | items/progress |
| get_research_items | query?, collectionId? | saved evidence |
| get_exchange_rate | none | decimal rate/date |
| calculate_budget | hypothetical typed item changes | totals and warnings, no write |
| convert_currency | amountMinor,currency | base amount or missing rate |
| compare_budget_scenarios | scenarios[] | incremental totals |
| check_itinerary_conflicts | candidate activities[] | overlaps/travel gaps |
| check_booking_conflicts | candidate dates/activities | conflict warnings |
| calculate_trip_duration | startDate,endDate | duration |
| validate_itinerary | candidate days[] | errors/warnings |
| research_travel_topic | topic, languages[], mode | grounded evidence IDs/claims |
| research_url | HTTPS URL | access status/evidence, no arbitrary fetch |
| compare_research_options | evidence IDs | structured comparison |
| find_relevant_saved_research | query | matching saved items |
| check_research_freshness | evidence IDs | stale flags |
| propose_profile_update | allowlisted profile patch,reason | pending proposal |
| propose_trip_update | typed destination/segment/trip ops | pending proposal |
| propose_budget_update | typed category/item ops | pending proposal |
| propose_booking_update | typed booking ops | pending proposal |
| propose_itinerary_update | typed day/activity ops | pending proposal |
| propose_packing_update | typed category/item ops | pending proposal |
| propose_research_save | selected evidence/collection | pending proposal |
| propose_grouped_changes | typed operations across domains | one pending proposal |

Proposal operation discriminated union `{domain,op:create|update|delete,entity,id?,fields}` with allowlisted per-entity schemas. Server derives previous values, validates references and computes after-state, warnings, revision, expiry (proposed 24h). Apply only explicit UI endpoint, atomic transaction, idempotent, stale check. Undo generates inverse proposal only when safe; destructive loss not guaranteed reversible. Tool calls cannot approve. Proposal generation itself can write pending metadata, not domain data.

## Response contract
Message parts discriminated union: markdown text (sanitized), table (headers/rows), recommendation (title, description, cost range/original currency, evidence IDs, action affordances), comparison, proposal (server proposal ID), citation references. Unknown fields stripped/rejected; unknown parts fall back safely to text. Sources bound to actual grounding metadata, never fabricated. Save research only explicit user action; operational chat history is not Saved library.

## Extraction contract
Document type enum, fields with nullable values, evidence page and excerpt when available, warnings, payment evidence. Flight segments have local depart/arrive date/time and zone, airports, airline/flight number, baggage, price/currency; hotel name/address/check-in/out, room, price, cancellation. Avoid passport/card data. No inference of paid. Review original PDF beside editable draft. Consent before transmission; verify provider retention and cleanup temporary files.
