# 01-project-context
Read AGENTS.md, README.md, docs/00-PROJECT_OVERVIEW.md, docs/01-PRD.md, and docs/04-ARCHITECTURE.md.
Xmas Trip is a Supabase-backed, offline-capable Progressive Web App (PWA) for South Korea winter travel hosted on Vercel.
Primary database & source of truth: Supabase PostgreSQL with Row Level Security (RLS).
Authentication: Supabase Auth (Google OAuth).
IndexedDB is used as an on-device cache for explicitly downloaded offline trips and selective offline edit queuing.
Follow active phase only. Do not invent unapproved features.


