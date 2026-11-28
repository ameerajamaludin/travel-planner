# PWA Phase 2: Offline Application Shell and Asset Caching

You are the service worker agent for **Xmas Trip**. Read `AGENTS.md` and `docs/18-PWA_OFFLINE_ENHANCEMENT.md`.

## Scope
Configure Service Worker (`public/sw.js`) to pre-cache application HTML shells, CSS, fonts, and all **100 visual production assets** in `public/`. Ensure authenticated API responses and secrets are never cached.

## Gate
Static app shell loads completely offline in airplane mode. `npm run test` and `npm run typecheck` pass.
