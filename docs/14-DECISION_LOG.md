# Decision log
Confirmed by user, in order: Korea-only scope; Korean pastel; grouped confirmed AI changes; allocation only; public Google registration; grounding first; low-cost paid usage; timeline/calendar/map; offline itinerary/bookings; packing and research library. Multiple private Korea trips; BYOK; no admin dashboard; one chat/trip; manual and AI itinerary; manual FX; professional PDF; conversational onboarding; English UI. Auto/Quick/Deep; all three research languages when relevant; inline and expandable citations; text/tables/cards; save only requested; rolling summary; user-selectable compatible model; personal usage/estimated costs; manual fallback; simple loading; reuse recent research and manual refresh. Final creative: hybrid photos/illustrations, ages 20–30, Dubu bear, standard bottom navigation, winter-only backgrounds, playful animation, Wunderlust display name. These supersede earlier emerald design, seasonal backgrounds, floating AI button, shared API key, expense tracking and multi-chat proposals.

Budget Category Empty State Alignment Decision:
- Updated Budget category zero-item rendering to reuse the canonical `EmptyState` component (`src/components/ui/EmptyState.tsx`) matching Itinerary.
- Removed custom `max-w-lg` constraints, nested circular image wrappers, and custom padding to ensure full-width alignment with the Trip Budget page header.
- Retained Dubu illustration (`/illustrations/states/empty-budget.png`), title ("Let's plan your travel money."), description ("Organise your budget into travel categories."), and primary "Add category" CTA button (`handleStartCreate`).

Overview Module UI/UX & Responsive Refinement Decisions:
- Refined the Trip Overview module (`/trips/[tripId]/overview`) to adhere strictly to the shared design system tokens, responsive card grid rules, typography mapping, and component reuse patterns established by Itinerary and Trips.
- Created and registered shared `OverviewNavigationCard` (`src/components/trips/OverviewNavigationCard.tsx`) with full-card clickability (`<Link>`), right-facing chevron navigation indicator (`ChevronRight`), feature illustration icon (`w-10 h-10`), hover, pressed (`active:scale-[0.99]`), and keyboard focus states.
- Reused `formatTripDates` (`18–27 Dec 2026`) and `formatMyr` (`Target: RM 5,000.00`) exported from `TripCard.tsx`.
- Standardized typography against Itinerary: `TripModuleHeader` title (`text-[24px]` font-bold) & subtitle (`text-xs font-normal text-ink/70`); navigation card titles (`text-[16px] font-semibold text-ink leading-snug`); card supporting text (`text-xs font-normal text-ink/70`); Ask Dubu recommendation title (`text-[18px] font-semibold text-ink`); preserving hero trip display title (`font-heading text-[clamp(1.5rem,4vw,2.25rem)] font-extrabold text-ink`) and badge (`text-[10px] font-extrabold uppercase text-white bg-primary`).
- Standardized spacing & dimensions: mobile page gutters 18px (`--trip-page-gutter: 1.125rem`), section gaps 16px (`space-y-4`), card padding 16px (`p-4`), card radius 16px (`rounded-2xl`), grid gaps 12px mobile (`gap-3`) and 16px tablet/desktop (`min-[712px]:gap-4`), button height 48px (`h-12`), button radius 14px (`rounded-[14px]`), icon-to-text gap 12px (`space-x-3`).
- Refined responsive grid: 4 equal columns on desktop (`≥1024px`), 2 × 2 grid on tablet & mobile (`340px - 1023px`), 1 column on ultra-narrow (`<340px`), with lone trailing card full-width spanning logic.
- Updated Ask Dubu recommendation banner to reuse outlined `AskDubuButton` (`mode="contextual"`) with canonical `Sparkles` icon, 48px height, 14px radius, right-aligned on desktop (`sm:w-auto`), full-width on mobile (`w-full`), preserving AI chat route (`/trips/[tripId]/chat`).

Budget Module UI/UX & Header Consolidation Decisions:
- Consolidated a shared `TripModuleHeader` component (`src/components/layout/TripModuleHeader.tsx`) across `Itinerary`, `Budget`, `Bookings`, `Overview`, `Offline`, `Packing`, and `Saved Wishlist` modules with uniform typography, rounded-2xl frosted glass banner card styling, standardized illustrated module icons, back navigation, and right-side action slot.
- Reused Itinerary's canonical `CurrencyAmountSlider` (`src/components/ui/CurrencyAmountSlider.tsx`) for Budget with bidirectional slider/input sync, RM/₩ display toggling, RM10/equivalent-KRW slider steps, horizontal row (`variant="row"`) and summary-card (`variant="card"`) modes. Budget pool and existing category target edits save online after a 500 ms debounce and commit on blur, pointer release, or supported keyboard slider actions; saves remain serialized and persist MYR minor units.
- Replaced dropdown three-dot menus on category cards with direct `Edit2` and `Trash2` action buttons and in-line card swap deletion confirmation matching Itinerary design (`AlertCircle`, `bg-rose-50/80` card, "Delete this category?", "This action cannot be undone.").
- Added compact red over-budget warning with 16px `AlertCircle` icon directly below Cost Allocation (`Your planned categories exceed your budget by RM 300.00.`) when planned categories exceed Cost Allocation.
- Standardized converted ₩ amount typography to `text-xs font-medium text-ink/60` (or `text-[11px] font-medium text-ink/60` for row cards) formatted cleanly as `≈ ₩264,000` without trailing `KRW` suffixes.
- Optimized responsive metric summary grid: 3 compact columns (~110–130px height) on desktop, 2 top financial columns + wrapped converter on tablet, and a combined financial card with collapsible currency converter on mobile.
- Confirmed funding calculations: Baseline prepaid does not consume Cost allocation; Additional allocated is the sum of Additional category allocations; Left to allocate is Cost allocation minus Additional allocated; Total planned is Baseline prepaid plus Additional allocated. Category allocation is the greater of its target and known item total when a target exists. Over-allocation is allowed and does not reset user-entered amounts.
- Confirmed current offline behavior for Budget: cached Budget records may exist in IndexedDB, but the Budget screen is API-backed and its writes are disabled offline. No completed Budget/expense mutation queue or verified cached Budget-screen rendering is claimed.

PWA Phase 4 Final Architecture & Offline Module Revamp Decisions:
- Finalized PWA enhancement with **offline read-only policy**.
- Promoted 4th navigation tab (`BottomTabBar` and `DesktopSidebar`) from Saved Wishlist (`/research`) to **Offline Travel Hub** (`/trips/[tripId]/offline`) with standard `Wifi` / `Download` icon.
- Retained PostgreSQL database tables (`research_collections`, `research_items`), API endpoints (`/api/v1/trips/[tripId]/research/*`), and IndexedDB stores (`cachedResearchCollections`, `cachedResearchItems`) to guarantee 100% data preservation and backward compatibility for existing saved wishlists.
- Expanded `/trips/[tripId]/offline` into a comprehensive Offline Travel Hub featuring:
  - Header with `TripModuleHeader` (`/illustrations/features/feature-offline.svg`).
  - Read-only cached Itinerary timeline view.
  - Cached Booking Wallet & PDF Document Viewer (`PdfViewerModal`).
  - Cached Packing Checklist status.
  - Automatic & manual offline cache refresh controls and storage quota monitoring.
  - Anchored three-dot dropdown menu on document cards (`DropdownMenu`) replacing popup modal overlays for initial menu invocation. Displays **View file**, **Rename**, **Change category**, **Replace file**, and divider-separated **Delete** with red destructive styling. Supports keyboard `Escape` dismissal, outside-click dismissal, single active dropdown menu enforcement, and direct sub-dialog triggering.
  - Hardened System-Generated Itinerary PDF Lifecycle across 9 verified scenarios: (1) Hides buttons & pinned section when itinerary is empty; (2) Adding first activity across trip reveals "Generate Itinerary PDF" without auto-generating; (3) Generates PDF with dates, times, locations, transport, notes, timestamp, and page numbers, pinned at top of All tab and cached in IndexedDB/Supabase; (4) Content hash change detection flags "Update available" with warm warning banner while preserving existing PDF until regeneration succeeds; (5) Deleting all activities automatically purges system PDF from Dexie, Supabase Storage and DB table while preserving user uploads; (6) Manual PDF deletion preserves itinerary activities; (7) In-flight race condition guard prevents stale requests from recreating deleted PDFs; (8) Offline policy disables generation/regeneration while allowing viewing cached PDFs; (9) UI state consistency across toolbar and empty state cards.
  - Standardized shared Document Storage Limits via central constants (`src/lib/constants/storage.ts`): Reduced total cumulative trip storage quota from 100 MB to 20 MB while retaining the 5 MB per-file limit. Enforced across client upload/replacement forms, itinerary PDF generator, and server-side document upload init API. Existing documents exceeding 20 MB are preserved, while storage-increasing actions are blocked until usage drops below limit.
- Standardized offline interaction boundaries: write mutations remain disabled offline with clear notification (`OfflineIndicator` / `OfflineReadOnlyBanner`). Pending mutation replay queues are explicitly excluded from V1.
- Retained Supabase PostgreSQL as primary cloud database & single source of truth.
- Retained Supabase Auth (Google OAuth) and Supabase Storage for private PDF documents.
- Strictly observed execution rule: No `npm test`, `tsc --noEmit`, or `next build` commands run. Only `npm run dev` executed for local live preview.


Proposed implementation defaults (not explicit user selections): Next.js/TypeScript modular monolith, palette/fonts/tabs/tagline, light theme, desktop sidebar + optional Dubu panel, 5MB per file and 20MB trip storage quota, 24h proposal expiry, 12 recent messages/16k input/4096 output targets, Leaflet, external Naver/Kakao links, encrypted key design, archive/duplicate, safe undo, direct upload. Adjust after tests; document changes.




Responsive Layout & Navigation System Specification Decisions:
- **Superseded for Trips, Overview, Itinerary, Budget, Offline, and Chat by the Mobile Spacing Standardisation Decision below:** Confirmed responsive layout baseline from 320px upwards, enforcing 16px mobile outer padding (px-3 py-4 sm:p-6 lg:p-8), 24px tablet padding (sm:p-6), 12�16px card gaps, and minimum 44�44px touch targets (min-h-[44px] min-w-[44px]).
- Established compact top navigation (Header.tsx clamped to 56px height on mobile) and 5-item mobile bottom navigation bar (BottomTabBar.tsx below 768px with env(safe-area-inset-bottom) safe-area padding).
- Preserved existing working tablet (768px�1023px) and desktop (1024px+ with DesktopSidebar) layouts.
- Enforced strict Zero Unintended Page-Level Horizontal Overflow policy (overflow-x-clip and min-w-0), allowing localized horizontal scrolling ONLY for date selectors, category tabs, and tab bars (overflow-x-auto no-scrollbar).
- Registered canonical reusable navigation components (Header, DesktopSidebar, BottomTabBar, TripModuleHeader, TripModulePage).
- Designated **Itinerary Module (/trips/[tripId]/itinerary)** as the canonical **First Implementation Target** (*Planned / In-Progress*).

Mobile Spacing Standardisation Decision:
- **Scope:** Applies to **Trips, Overview, Itinerary, Budget, Offline, and Chat**. **Bookings and Packing are explicitly excluded** and retain their current layouts pending a separate approved decision.
- From 320px up to, but not including, the existing tablet/iPad breakpoint, standardise **mobile page gutters at 16px**, **major section rhythm at 16px**, and **standard data-card and form internal padding at 16px**.
- Maintain a **12px gap between peer cards**. This is the single card-stack value; do not use a 12–16px range for the scoped modules.
- Maintain **16px horizontal navigation gutters** independently of page-card spacing, including the documented safe-area treatment for fixed navigation.
- Maintain a **minimum 44×44px touch target** for every interactive control. Existing specialized visual dimensions may exceed that minimum.
- Preserve the existing **iPad/tablet and desktop layouts from `sm`/768px upward**. This decision changes only the documented mobile spacing baseline and does not authorize responsive migration or implementation work.
- **Superseded:** Earlier 18px Itinerary-pilot requirements for mobile page gutters, section rhythm, and standard card/form padding; the prior `12–16px` mobile card-gap range; and any legacy 12px outer mobile-gutter interpretation for this scoped set of modules. The 12px peer-card gap and the 16px navigation gutter remain intentional and are not superseded.

Tablet/Desktop Sidebar Navigation Decision:
- The shared `DesktopSidebar` begins at **712px** to include Galaxy Tab S4 portrait (712×1138), while retaining its existing compact icon rail through below 1024px and expanded icon-and-label mode from 1024px upward. The existing mobile navigation components remain unchanged below this boundary.
- Active sidebar destinations use soft `bg-lilac/70`, `text-primary`, and semibold typography; inactive destinations remain transparent with neutral `text-ink/80`; hover uses `bg-lilac/30`; and keyboard focus uses the shared visible primary focus ring/offset. Only the active module route receives the active style. Existing destinations, labels, icons, spacing, and Ask Dubu `Sparkles` behaviour are preserved.