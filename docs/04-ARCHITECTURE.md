# Architecture
One Next.js App Router monolith on Vercel, Node runtime for AI/crypto/PDF, TypeScript strict, npm. Supabase PostgreSQL/Auth/private Storage. Tailwind/shadcn/Lucide, TanStack Query where client cache useful, React Hook Form/Zod, date-fns with timezone-aware utilities, Motion/Embla/dnd-kit when needed, React Leaflet pending map spike, React-pdf, IndexedDB/service worker, Vitest/Playwright.

Browser → authenticated Next.js route handlers → domain services → Supabase (user-scoped RLS). AI gateway → credential service → Gemini adapter → typed tool executor → domain read/proposal services. No browser Gemini key storage or direct model SQL. Database remains source of truth. Privileged service key only narrowly scoped cleanup/credential operations; validate session and ownership first. PDF direct upload to private bucket via authorized path; server reads by document ID. Avoid large payloads through Vercel functions. Bounded requests, cancellation and retry.

```text
src/app/(public)/, (auth)/, (app)/trips/[tripId]/...
src/app/api/v1/...
src/features/{profile,trips,budget,bookings,itinerary,packing,research,chat,offline}/
src/components/{ui,layout,brand}/
src/lib/{supabase,validation,money,dates,pdf,offline,ai}/
src/lib/ai/{providers,orchestrator,prompts,tools,schemas,policies,services}/
supabase/migrations/; tests/{unit,integration,e2e}/; public/{brand,mascots,images,illustrations}/
```

Routes: /, /login, /auth/callback, /onboarding, /privacy, /trips, /settings/{profile,ai,account}, /trips/[tripId]/{overview,details,itinerary,budget,bookings,packing,research,chat,offline}. Server components for initial secure reads; client components for interactions. Never cache authenticated pages publicly. Domain services shared by manual APIs and AI proposals. Use migrations, generated DB types, stable IDs, UTC timestamps and IANA timezone identifiers. Store local activity date/time plus timezone; international flights have separate departure and arrival zones. Use decimal/minor unit arithmetic.

Map spike: licensed tile provider with attribution, verified coordinates only; no bulk tile download; external Naver/Kakao navigation links. Offline map not required. Validate model compatibility, streaming, citation persistence terms, Vercel timeouts and PDF font embedding before production.
