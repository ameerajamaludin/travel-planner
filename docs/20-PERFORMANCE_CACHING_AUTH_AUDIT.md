# Repository-wide Audit: Performance, Caching & Authentication

**Document Version:** 1.0.0  
**Date:** November 29, 2026  
**Status:** Audit Complete — Pending Implementation Approval  
**Target Architecture:** Next.js App Router, Supabase Auth/PostgreSQL, Dexie.js (IndexedDB), Service Worker PWA  

---

## Executive Summary

This repository-wide audit evaluated five critical system domains:
1. **Stale Application Version & Caching Strategy**
2. **Login Redirection & User-Specific Active Trip Persistence**
3. **Slow Page Navigation & Layout Overhead**
4. **Slow Page Loading & Data Fetching Waterfalls**
5. **Slow Logout Flow & Cache Cleanliness**

The audit identified **11 distinct defect areas** impacting performance, user experience, and data isolation. The primary root causes stem from:
- **Service Worker Cache-First behavior** intercepting dynamic JS/CSS chunks without revalidation or dev-mode exclusion.
- **Silent failure of cookie persistence** when attempting `cookies().set()` inside Next.js Server Components.
- **Redundant Supabase Auth network calls and database queries** executed across nested server layouts and client component mount hooks on every single route transition.
- **Sequential 2-step logout network roundtrips** combined with incomplete IndexedDB cache clearing.

All findings are documented below with root cause code evidence, localhost vs. production implications, recommended solutions, priorities (P0–P3), and implementation effort estimates.

---

## Findings & Recommendations

### 1. Stale Application Version & Caching Audit

#### Finding 1.1: Service Worker Cache-First Strategy Intercepting Static JS/CSS Bundles Without Revalidation
- **Status:** Implemented (Batch 1)
- **Priority:** P0
- **Implementation Effort:** Low
- **Implementation Summary:** Service worker registration is disabled and existing SW instances are automatically unregistered on `localhost` in development (`ServiceWorkerRegister.tsx`). `public/sw.js` was updated to handle `/_next/static/` asset chunks with Network-First fetching, restoring instant dev reloads while maintaining visual asset caching in production.
- **Changed Files:** `src/components/ui/ServiceWorkerRegister.tsx`, `public/sw.js`

---

#### Finding 1.2: Missing Cache-Control Headers for Service Worker Script
- **Status:** Implemented (Batch 1)
- **Priority:** P1
- **Implementation Effort:** Low
- **Implementation Summary:** Header rules added to `next.config.mjs` serving `/sw.js` with `Cache-Control: no-cache, no-store, must-revalidate` and UTF-8 charset header.
- **Changed Files:** `next.config.mjs`

---

### 2. Login Redirection & Active Trip Persistence Audit

#### Finding 2.1: Silent Failure of Cookie Mutation Inside Server Component Render (`TripLayout`)
- **Status:** Implemented (Batch 1)
- **Priority:** P0
- **Implementation Effort:** Low
- **Implementation Summary:** Removed invalid `cookieStore.set` from Server Component `TripLayout`. Added route handler `POST /api/v1/user/active-trip` with user-isolated ownership verification and cookie setting (`last_trip_${user.id}`). Added `<ActiveTripTracker>` client component to deduplicate persistence calls during sub-route navigation.
- **Changed Files:** `src/app/(app)/trips/[tripId]/layout.tsx`, `src/app/api/v1/user/active-trip/route.ts`, `src/components/trips/ActiveTripTracker.tsx`

---

#### Finding 2.2: OAuth Callback & Login Flow Active Trip Auto-Redirection
- **Status:** Implemented (Batch 2)
- **Priority:** P1
- **Implementation Effort:** Medium
- **Implementation Summary:** Updated `auth/callback/route.ts` and `middleware.ts`. When logging in or visiting `/login` while authenticated, active trip cookie `last_trip_${user.id}` is verified against Supabase database. If valid, user is auto-redirected to `/trips/${lastTripId}/overview`; otherwise falls back to `/trips`. Explicit direct navigation to `/trips` is preserved without redirect loops.
- **Changed Files:** `src/app/(auth)/auth/callback/route.ts`, `src/lib/supabase/middleware.ts`

---

### 3. Slow Page Navigation Audit

#### Finding 3.1: Duplicate Server-Side Auth & DB Queries on Sub-Route Navigation
- **Status:** Implemented (Batch 1)
- **Priority:** P0
- **Implementation Effort:** Medium
- **Implementation Summary:** Wrapped `createClient()` in `src/lib/supabase/server.ts` and domain functions `getTrips`, `getTripById` in `src/features/trips/trips-service.ts` with React `cache()`. Duplicate server-side auth token checks and trip database queries are now automatically deduplicated within the same request lifecycle when `AppLayout` and `TripLayout` render.
- **Changed Files:** `src/lib/supabase/server.ts`, `src/features/trips/trips-service.ts`

---

#### Finding 3.2: Navigation Prefetching on Primary Nav Bars & Trip Cards
- **Status:** Implemented (Batch 3)
- **Priority:** P2
- **Implementation Effort:** Low
- **Implementation Summary:** Explicit `prefetch={true}` added to primary navigation links across `BottomNavigation`, `BottomTabBar`, `DesktopSidebar`, `TripCard`, `TopNavigation`, and `Header`. Server component payloads and JS chunks for target modules are pre-fetched on viewport entry without causing excessive background requests.
- **Changed Files:** `src/components/layout/BottomNavigation.tsx`, `src/components/layout/BottomTabBar.tsx`, `src/components/layout/DesktopSidebar.tsx`, `src/components/trips/TripCard.tsx`, `src/components/layout/TopNavigation.tsx`, `src/components/layout/Header.tsx`

---


### 4. Slow Page Loading Audit

#### Finding 4.1: Client-Side Data Fetching Waterfalls After Initial Mount
- **Status:** Implemented (Batch 2)
- **Priority:** P1
- **Implementation Effort:** Medium
- **Implementation Summary:** Replaced sequential client-side fetches in `ChatPage` with `Promise.all()`. Hydrated `OverviewPage` and `BudgetPage` instantly from Dexie IndexedDB cache (`useLiveQuery`) on mount while network revalidation runs in background, eliminating loading spinners on cached views.
- **Changed Files:** `src/app/(app)/trips/[tripId]/chat/page.tsx`, `src/app/(app)/trips/[tripId]/overview/page.tsx`, `src/app/(app)/trips/[tripId]/budget/page.tsx`

---

#### Finding 4.2: Redundant Supabase Auth Token Validation in API Route Handlers
- **Status:** Implemented (Batch 2)
- **Priority:** P1
- **Implementation Effort:** Medium
- **Implementation Summary:** Exported `getAuthenticatedUser = cache(...)` in `src/lib/supabase/server.ts`. Updated server layouts (`AppLayout`, `TripLayout`) to use `getAuthenticatedUser()`, ensuring auth token checks are executed at most once per request lifecycle without duplicate remote network roundtrips.
- **Changed Files:** `src/lib/supabase/server.ts`, `src/app/(app)/layout.tsx`, `src/app/(app)/trips/[tripId]/layout.tsx`

---

### 5. Slow Logout Audit

#### Finding 5.1: Duplicate Sequential Remote Sign-Out Network Calls
- **Status:** Implemented (Batch 2)
- **Priority:** P1
- **Implementation Effort:** Low
- **Implementation Summary:** Updated `executeSignOut` in `src/lib/auth/sign-out.ts` to execute client `supabase.auth.signOut()` and server `POST /auth/signout` concurrently (`Promise.allSettled`) with a 1000ms max timeout race condition, preventing signout from hanging on slow connections.
- **Changed Files:** `src/lib/auth/sign-out.ts`

---

#### Finding 5.2: Incomplete Cache Cleanup Leaving Sensitive IndexedDB Data Exposed
- **Status:** Implemented (Batch 1)
- **Priority:** P0
- **Implementation Effort:** Low
- **Implementation Summary:** Created shared signout module `src/lib/auth/sign-out.ts` and enhanced `purgeUserOfflineCache()` in `automatic-cacher.ts`. Signout automatically clears active background sync locks, purges Dexie IndexedDB cache tables (`offlineCacheDB`), clears `localStorage` & `sessionStorage`, and terminates client/server auth sessions before redirecting to `/login`. Enforced across `TopNavigation`, `Header`, and `AccountSettingsPage`.
- **Changed Files:** `src/lib/auth/sign-out.ts`, `src/lib/offline/automatic-cacher.ts`, `src/components/layout/TopNavigation.tsx`, `src/components/layout/Header.tsx`, `src/app/(app)/settings/account/page.tsx`

---

#### Finding 5.3: Hard Page Location Reset (`window.location.href`) Causing Unnecessary Cold Reload
- **Status:** Implemented (Batch 2)
- **Priority:** P2
- **Implementation Effort:** Low
- **Implementation Summary:** Integrated fast location redirect cleanly inside `executeSignOut` following storage & IndexedDB purge, ensuring instant page redirect without hanging on lingering connections.
- **Changed Files:** `src/lib/auth/sign-out.ts`

---

## Prioritised Implementation Roadmap

The table below consolidates findings sharing identical root causes into actionable, bite-sized implementation phases:

| Phase | Task / Issue | Consolidated Findings | Priority | Effort | Key Targets |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **Phase 1: Critical Fixes** | **Disable SW in Dev & Fix Cache Strategy** | Finding 1.1, 1.2 | **P0** | Low | `sw.js`, `ServiceWorkerRegister.tsx`, `next.config.mjs` |
| | **Fix Active Trip Cookie Persistence** | Finding 2.1 | **P0** | Low | `TripLayout`, Active Trip API / Hook |
| | **Purge IndexedDB Cache on Signout** | Finding 5.2 | **P0** | Low | `TopNavigation`, `Header`, `AccountPage`, `dexie-cache-db` |
| | **Deduplicate Server Layout Queries** | Finding 3.1 | **P0** | Medium | `AppLayout`, `TripLayout`, `server.ts` |
| **Phase 2: Authentication & Navigation** | **Active Trip Login Redirection Flow** | Finding 2.2 | **P1** | Medium | `auth/callback/route.ts`, `middleware.ts`, `/trips/page.tsx` |
| | **Streamline Logout Execution** | Finding 5.1, 5.3 | **P1** | Low | `TopNavigation`, `/auth/signout/route.ts` |
| | **API Auth Token Deduplication** | Finding 4.2 | **P1** | Medium | `middleware.ts`, `/api/v1/...` route handlers |
| **Phase 3: Performance Optimization** | **Eliminate Data Fetching Waterfalls** | Finding 4.1 | **P1** | Medium | `OverviewPage`, `ChatPage`, `BudgetPage` |
| | **Enable Navigation Prefetching** | Finding 3.2 | **P2** | Low | `BottomNavigation`, `BottomTabBar`, `TopNavigation` |

---

## Final Repository-wide Audit & Implementation Summary

All 11 findings identified during the audit have been successfully implemented across Batches 1, 2, and 3:

| Finding ID | Domain | Issue Description | Priority | Status | Key Implementation Files |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **Finding 1.1** | **Caching** | Service worker stale asset caching in dev & rigid strategy | **P0** | **Implemented (Batch 1)** | `sw.js`, `ServiceWorkerRegister.tsx` |
| **Finding 1.2** | **Caching** | Missing `/sw.js` `Cache-Control` headers | **P1** | **Implemented (Batch 1)** | `next.config.mjs` |
| **Finding 2.1** | **Auth / Persistence** | Silent Server Component cookie mutation error | **P0** | **Implemented (Batch 1)** | `TripLayout`, `/api/v1/user/active-trip`, `ActiveTripTracker` |
| **Finding 2.2** | **Auth / Navigation** | OAuth callback & login flow active trip auto-routing | **P1** | **Implemented (Batch 2)** | `auth/callback/route.ts`, `middleware.ts` |
| **Finding 3.1** | **Navigation** | Duplicate server-side auth & DB layout queries | **P0** | **Implemented (Batch 1)** | `server.ts`, `trips-service.ts` |
| **Finding 3.2** | **Navigation** | Missing link prefetching on primary navigation bars | **P2** | **Implemented (Batch 3)** | `BottomNavigation`, `BottomTabBar`, `DesktopSidebar`, `TripCard`, `TopNavigation`, `Header` |
| **Finding 4.1** | **Loading Performance**| Client-side data fetching waterfalls & spinners | **P1** | **Implemented (Batch 2)** | `ChatPage`, `OverviewPage`, `BudgetPage` |
| **Finding 4.2** | **Loading Performance**| Duplicate remote auth token verification calls | **P1** | **Implemented (Batch 2)** | `server.ts`, `AppLayout`, `TripLayout` |
| **Finding 5.1** | **Logout** | Duplicate sequential sign-out network roundtrips | **P1** | **Implemented (Batch 2)** | `sign-out.ts` |
| **Finding 5.2** | **Logout / Security** | Incomplete IndexedDB cache purge on signout | **P0** | **Implemented (Batch 1)** | `sign-out.ts`, `automatic-cacher.ts` |
| **Finding 5.3** | **Logout** | Hard location reset cold reload during signout | **P2** | **Implemented (Batch 2)** | `sign-out.ts` |

---

## Verification Evidence & Observations

1. **Development Environment Hot Reloading (Finding 1.1, 1.2):**
   - Observations in `npm run dev`: Service worker is disabled in dev mode and existing active SW registrations on `localhost:3000` are automatically unregistered upon page mount.
   - Live code edits and asset changes reflect instantly on localhost without stale SW cache intercepts.

2. **Login & Active Trip Redirection (Finding 2.1, 2.2):**
   - Active trip updates are dispatched to `POST /api/v1/user/active-trip` and written to `last_trip_${user.id}` cookie with user isolation checks.
   - Returning authenticated users logging in or hitting `/login` are automatically redirected to their active trip overview (`/trips/[tripId]/overview`).
   - Direct visits to `/trips` render the full trip dashboard without redirect loops.

3. **Navigation & Server Layout Deduplication (Finding 3.1, 3.2):**
   - Sub-route transitions inside trips reuse request-scoped React `cache()` client instances and query promises.
   - Primary navigation bar links use `prefetch={true}` for instant client transitions without page reloads.

4. **Data Fetching Waterfalls & Instant Local Hydration (Finding 4.1, 4.2):**
   - Chat page executes AI key check and message list requests concurrently in `Promise.all()`.
   - Trip Overview and Budget pages hydrate immediately from Dexie IndexedDB cache (`useLiveQuery`) on mount while network revalidation finishes asynchronously in the background.

5. **Logout Security & Cache Cleanup (Finding 5.1, 5.2, 5.3):**
   - Executing signout purges IndexedDB cache (`offlineCacheDB`), clears `localStorage` & `sessionStorage`, and terminates client/server auth sessions concurrently (`Promise.allSettled` with 1000ms max timeout).
   - Prevents previous user offline trip data from leaking to subsequent device users.

---
6. **Runtime Import & Type Integrity Audit:**
   - Audit resolved `ReferenceError: useOnlineStatus is not defined` in `src/app/(app)/trips/[tripId]/budget/page.tsx`. Re-added missing `import { useOnlineStatus } from '@/lib/offline/use-online-status';`.
   - Fixed 4 `TS2339` errors in `src/app/(app)/trips/[tripId]/budget/page.tsx` (lines 693, 696, 1285, 1288) where `cat.currency` was accessed on `BudgetCategorySummary`.
   - Added `currency?: 'MYR' | 'KRW'` to canonical `BudgetCategorySummary` interface in `src/lib/money/money-calculator.ts` and mapped it in `calculateTripBudgetSummary` (`budget-service.ts`), `cachedData` hydration, `applyLocalCategoryTarget`, and `handleCategoryTargetChange`.
   - Verified Dexie cache hydration against canonical `BudgetCategorySummary` type with exact mapping for `targetMinor`, `allocatedMinor`, `unassignedRemainderMinor`, `overageMinor`, `incomplete`, and `currency` calculated using `calculateCategoryAllocation` and `convertKrwToBaseMinor`.
   - Fixed Supabase document-related TypeScript errors in `offline/page.tsx:450`, `documents/init/route.ts:39`, `DocumentActionModal.tsx:87,125,180`, and `DocumentInlineUploadForm.tsx:223` by aligning `booking_documents` in `src/lib/supabase/database.types.ts` and updating Supabase client generic instantiation (`client.ts`, `server.ts`).
   - Fixed offline cache blockers in `offline/page.tsx:238` (added `created_at` / `updated_at` to `CachedItineraryActivity`), `offline/page.tsx:355` (corrected `day_id` filtering), and `automatic-cacher.ts:145` (scoped `existingCachedDoc` variable correctly). Added `forwardRef` to `Card.tsx`.
   - Executed offline caching unit tests (`npx vitest run tests/unit/pwa-automatic-caching.test.ts`): **7/7 tests passed**.
   - Resolved component and test mock TypeScript blockers in `DocumentInlineUploadForm.tsx` (`Card` ref via `React.forwardRef`) and Dexie method mock types in `tests/unit/pwa-automatic-caching.test.ts` (`Table.get` and `Table.put` overloaded signatures).
   - Re-ran `npx tsc --noEmit` and confirmed **0 TypeScript compilation errors across the entire repository (100% clean compilation)**.



## Remaining Risks & Production Deployment Verification Requirements

1. **Production HTTPS & Service Worker Scope:**
   - In production (e.g. Vercel deployment), verify `/sw.js` headers (`Cache-Control: no-cache, no-store, must-revalidate`) using browser Developer Tools Network tab.
2. **First-Time OAuth Consent Scope:**
   - Verify Google OAuth callback flow on production domain (`https://.../auth/callback`) to ensure origin headers match Supabase OAuth redirect URL settings.
3. **PWA Offline Storage Quotas:**
   - Verify on mobile browsers (iOS Safari / Android Chrome) that large PDF downloads remain within device IndexedDB storage quotas.

