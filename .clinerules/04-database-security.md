# 04-database-security
Follow docs/04, docs/05, and docs/09:
- Primary database is Supabase PostgreSQL with Row Level Security (`auth.uid() = owner_id`).
- Same-trip composite foreign keys enforce cross-record integrity.
- BYOK Gemini API key encrypted server-side (`AES-256-GCM`). Never expose keys to client browsers.
- Private PDF booking documents stored in Supabase Storage with owner-path prefix rules and short-lived signed URLs.
- IndexedDB used on-device for caching downloaded offline trips and queuing selective offline edits.


