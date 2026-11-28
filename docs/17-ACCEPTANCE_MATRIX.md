# Acceptance matrix
| Phase | Requirements | Exit evidence |
|---|---|---|
| 1 | AUTH-01 TRIP-01 UI-01 PRIV-01 | OAuth + two-user isolation + responsive shell |
| 1.5 | UI-01 (Visual Integration) | 100 visual production assets integrated across UI |
| 2 | PROF-01 manual BUD-01/02 BOOK-01 ITIN-01 manual | CRUD, money tests, private upload, dates |
| 3 | AI-01/02/04 PROF-01 conversational | encrypted BYOK, chat, proposals, fallback |
| 4 | AI-03/05 RES-01 BOOK-02 ITIN-02 | grounding spike, citation mapping, extraction review, planning |
| 5 | ITIN-01 PDF-01 PACK-01 OFF-01 UI-01 | three views, PDF, packing, offline device tests |
| 6 | all | staging smoke, security gates, actual device QA, deployment checklist |

## Trips dashboard audit evidence

| Requirement | Implemented evidence | Remaining manual verification |
|---|---|---|
| TRIP-01 | `/trips` loads authenticated trip data, opens the existing POST creation flow, refreshes after successful creation, and renders the reusable overview-linked `TripCard`. Existing server-side trip deletion remains outside the dashboard card redesign; callers must refresh the list after a successful last deletion. | Create a first trip and delete the final trip against a configured Supabase environment. |
| UI-01 | Loading, fetch-error, successful-empty, and populated states are mutually exclusive; the Trips grid uses two equal columns at every viewport, with one-trip and odd-final cards spanning both columns; 16:9 winter artwork, canonical Dubu assets, safe-area clearance, 712px tablet gap handoff, and no-overflow safeguards are documented in `docs/03-UI_UX_DESIGN.md`. | Inspect 1-, 2-, 3-, 4-, and 5-trip datasets at 320px, 375px, 390px, 412px, 712px portrait/landscape, iPad, and desktop in the browser/device tools. |
Definition of done: implementation + migration if needed + tests + accessible states + docs updated. Report untested items explicitly. No demo data shown as confirmed. No real credentials in tests. Acceptance criteria in PRD and testing guide are cumulative.
