# Acceptance matrix
| Phase | Requirements | Exit evidence |
|---|---|---|
| 1 | AUTH-01 TRIP-01 UI-01 PRIV-01 | OAuth + two-user isolation + responsive shell |
| 2 | PROF-01 manual BUD-01/02 BOOK-01 ITIN-01 manual | CRUD, money tests, private upload, dates |
| 3 | AI-01/02/04 PROF-01 conversational | encrypted BYOK, chat, proposals, fallback |
| 4 | AI-03/05 RES-01 BOOK-02 ITIN-02 | grounding spike, citation mapping, extraction review, planning |
| 5 | ITIN-01 PDF-01 PACK-01 OFF-01 UI-01 | three views, PDF, packing, offline device tests |
| 6 | all | staging smoke, security gates, actual device QA, deployment checklist |

Definition of done: implementation + migration if needed + tests + accessible states + docs updated. Report untested items explicitly. No demo data shown as confirmed. No real credentials in tests. Acceptance criteria in PRD and testing guide are cumulative.
