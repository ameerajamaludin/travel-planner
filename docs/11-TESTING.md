# Test strategy and release gates
Use Vitest for money, dates, schemas, proposal state, context and citation mapping; Supabase local integration tests for policies and RPC; Playwright for mobile/desktop journeys. Mock Gemini for deterministic tests; opt-in live capability tests using disposable user key, never committed. Use synthetic PDFs and users. Record command, status, date and evidence. No release with unresolved critical security defects.

| Test | Expected |
|---|---|
| BUD-01 baseline | RM3700 additional; baseline flight/hotel excluded; unknown costs flagged |
| BUD-02 conversion | 50000 KRW at illustrative 330 KRW/MYR = RM151.52; invalid rate rejected |
| BUD-03 links | booking/packing/activity linked to same item counted once |
| BUD-04 targets | target 600, items 400 → 200 remainder, allocation 600; items 700 → overage 100 |
| BUD-05 later payment | additional-funded item marked prepaid still consumes allocation |
| DATE-01 | midnight ambiguity flagged; Korea/Malaysia timezone difference correct |
| AUTH-01 | Google sign-in/callback/logout; unauth protected routes |
| RLS-01 | user B cannot read/write user A trip, child rows, PDFs or proposals |
| RLS-02 | forged cross-trip FK rejected; service endpoints check ownership |
| KEY-01 | ciphertext only at rest; no secret in browser/network response/logs |
| AI-01 | missing/invalid key manual fallback; unavailable model selection |
| AI-02 | current budget overrides old summary; one chat per trip; retries dedup |
| AI-03 | grounding citations match evidence; inaccessible social link marked |
| AI-04 | prompt injection cannot apply writes or leak credentials |
| ACT-01 | grouped approval atomic; reject unchanged; double click idempotent |
| ACT-02 | manual edit invalidates proposal; failed operation rolls back |
| PDF-01 | synthetic flight/hotel extracts null unknown, payment not inferred |
| PDF-02 | invalid/oversized PDF denied, private download owner-only |
| PDF-03 | export Korean glyphs, pagination, no sensitive refs by default |
| UI-01 | 320/375/390/768/1280 widths, keyboard, screen reader, contrast, reduced motion |
| OFF-01 | downloaded itinerary/PDF opens offline after reload; signout purges |
| RES-01 | no Saved item until explicit request; stale refresh available |
| DEL-01 | account/trip cleanup and retry behavior |

CI target: npm ci, lint, typecheck, unit tests, build; integration/e2e with isolated test config. Test API rate limits, cancellation, malformed SSE and upstream outages. Manual device QA and browser storage checks before release. Measure image weight and responsiveness; no hard performance guarantee until measured.
