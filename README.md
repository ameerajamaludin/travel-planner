# Wunderlust | travel-planner-v1
Supabase-Backed Offline-Capable Progressive Web App — November 2026.

## Start here
1. Open in VS Code. Review `AGENTS.md`, `docs/00-PROJECT_OVERVIEW.md`, and `docs/04-ARCHITECTURE.md`.
2. Configure `.env.local` with Supabase project URL and publishable key template from `.env.example`.
3. Apply database migration SQL scripts (`supabase/migrations/`) to your Supabase project.
4. Run PWA enhancement prompts in order (`prompts/pwa-phase-01` through `pwa-phase-05`).
5. Execute `npm run dev` to launch the local development server at `http://localhost:3000`.

## Document map
- 00–03: product, requirements, user flows, visual design
- 04–06: architecture, relational database schema (Supabase PostgreSQL), API contracts
- 07–08: AI hybrid assistant design (Online Gemini BYOK vs. Offline Rule-based)
- 09–11: security & RLS policies, offline strategy & cache sync, test matrix
- 12–14: development roadmap, deployment guide, decision log
- 15–17: Dubu mascot & 100-asset inventory, research policy, cumulative acceptance matrix
- 18–19: PWA Offline Enhancement spec & Offline Sync Protocol
- ASSET_INDEX & ASSET_USAGE_GUIDELINES: 100-asset production visual inventory catalog and usage rules



