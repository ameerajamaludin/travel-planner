# PWA Offline Enhancement Specification (Supabase-Backed)

This document defines the PWA installation, application shell caching, offline trip caching, and current read-only offline architecture for **Wunderlust**.

---

## 1. System Architecture
- **Primary Source of Truth**: Remote Supabase PostgreSQL Cloud database with Row Level Security (RLS) policies (`auth.uid() = owner_id`).
- **Offline Storage**: On-device IndexedDB via Dexie.js (`XmasTripOfflineCacheDB`) acts as:
  1. An **offline cache** for trip records downloaded or refreshed while online.
  2. Local storage for cached private booking PDF blobs.

---

## 2. PWA Installation & App Shell Caching
- **Web App Manifest (`public/manifest.json`)**: Configures app name, standalone display mode, start URL, theme colors, and icons (including 512px maskable icon).
- **Service Worker (`public/sw.js`)**:
  - Pre-caches application HTML shell routes, fonts, CSS, and all **100 visual production assets** in `public/`.
  - Pre-caches the approved root launch artwork (`/brand/splash-screen-mobile.png` and `/brand/splash-screen-tablet.png`) so the initial in-app splash can render during offline PWA startup after installation.
  - Caches static resources cache-first.
  - Never caches authenticated API responses or private API keys/session tokens.

---

## 3. Explicit "Download Trip for Offline Access" & 4th Tab Navigation
- **Navigation Promotion**: The 4th tab in navigation (`BottomTabBar` and `DesktopSidebar`) is promoted to **Offline Travel Hub** (`/trips/[tripId]/offline`).
- **Data Preservation**: Existing Research Wishlist database tables (`research_collections`, `research_items`) and IndexedDB tables remain active and supported to ensure zero data loss.
- **Offline Hub Features**:
  1. Downloads structured trip records (Itinerary, Bookings metadata, Packing Checklist, Chat History) into local IndexedDB.
  2. Downloads private PDF document attachments as binary `Blob` objects stored securely in browser-local storage.
  3. Displays cached Itinerary timeline view, PDF ticket viewer (`PdfViewerModal`), and packing progress offline.
  4. Displays last successful download timestamp, data freshness, and storage usage quota.

---

---

## 5. Document Upload Validation & Action Menu Specification
- **Per-Trip Storage Quota & File Size Limits**:
  - **Per-File Limit**: Retains 5 MB maximum size per uploaded document.
  - **Cumulative Trip Storage Limit**: Enforces a strict 20 MB total storage limit per trip across all uploaded documents and system-generated itinerary PDFs.
  - **Enforcement**: Enforced on both client (`validateFile`, inline form, PDF generator, document replacer) and server (`POST /api/v1/trips/[tripId]/documents/init`).
  - **Over-Limit Handling**: Existing files exceeding 20 MB are preserved intact, but any additional storage-increasing operation (uploads, replacements, PDF generation) is blocked with clear validation messages (`"Trip 20 MB storage limit exceeded."`).
- **Supported File Formats**: PDF, PNG, JPG, JPEG only (`application/pdf`, `image/png`, `image/jpeg`).
- **Duplicate Content Detection**:
  - Uses SHA-256 file content hashes (Web Crypto `crypto.subtle.digest('SHA-256')`), not filenames alone.
  - Checks incoming files against existing trip documents in IndexedDB/Supabase and files in the active upload queue.
  - Duplicate files display inline error message `"This file has already been added."` and are excluded from valid upload counts and storage quota calculations.
  - Files with identical names but different file content are allowed. Automatic overwriting is prohibited; replacements use the explicit **Replace File** action.
  - Server-side duplicate detection (`409 Conflict`) enforces content hash uniqueness on upload initialization APIs.
- **Granular Retries & Error Handling**:
  - Successfully uploaded files are retained across operations.
  - Client-side validation errors (unsupported format, > 5 MB, quota exceeded) display red cards (`bg-rose-50/80 border-rose-300`), red alert icons, and specific error messages without a Retry button; users must remove or replace the file.
  - Operational failures (e.g. cloud upload or cache error) display a **`Retry`** button that re-attempts ONLY the failed item using an idempotent document ID.
  - If cloud upload succeeded but offline caching failed, retry executes caching only. Retry is disabled while offline or in progress.
- **Document Actions Menu**:
  - Three-dot menu (`MoreVertical`) opens an anchored `DropdownMenu` directly below the three-dot button (aligned right, without modal backdrop/popup overlay) supporting **View file**, **Rename**, **Change category**, **Replace file**, and **Delete**.
  - Selecting **Rename**, **Change category**, **Replace file**, or **Delete** opens a focused action dialog (`DocumentActionModal`).
  - Dropdown automatically closes on click outside, pressing `Escape`, selecting an action, or toggling the three-dot icon again. Only one dropdown menu can be open at a time.
  - Replacing a file keeps the original document intact until replacement succeeds.
  - Deletion requires explicit user confirmation.
  - All write mutations in the dropdown menu are disabled while offline, preserving read-only view access.

- **System-Generated Itinerary PDF Lifecycle**:
  - **Empty Itinerary**: When 0 itinerary activities exist for a trip, Generate/Regenerate Itinerary PDF buttons and the pinned Itinerary section are hidden.
  - **Activity Creation**: Adding the first activity across the trip displays the "Generate Itinerary PDF" button without auto-generating a PDF.
  - **PDF Generation & Pinning**: Generates a PDF containing trip dates, daily activities, times, addresses, transport notes, notes, generated timestamp, and page numbers. Saved to Supabase Storage and cached in IndexedDB. Pinned at top of All tab in Offline module.
  - **Itinerary Modifications & Update Detection**: Detects activity additions, edits, deletions, reordering, and schedule changes reactively via `useLiveQuery` content hash & timestamp comparison. Displays amber "Update available" badge alongside "Available offline" status with inline message `"Your itinerary has changed. Regenerate the PDF to include your latest activities."` while preserving existing cached PDF access until regeneration succeeds. Clears outdated status upon successful regeneration.
  - **Deleting All Activities**: Deleting all activities automatically purges the system-generated PDF from Dexie, Supabase Storage, and metadata, hiding the pinned section and resetting button states while preserving user-uploaded documents.
  - **Manual PDF Deletion**: Removing the system PDF from cloud and cache preserves all underlying itinerary activities.
  - **Offline Policy & Race Condition Protection**: Disable generation, regeneration, and deletion while offline. Re-verifies activity presence before persisting to prevent outdated requests from restoring deleted PDFs.
