# Offline Sync Protocol Specification

This document records a proposed client-generated UUID, mutation queue, conflict detection, idempotency, and background synchronization protocol for **Wunderlust**. It is not implemented or verified in the current read-only offline release.

---

## 1. Proposed Pending Mutation Queue Schema (`offline_mutation_queue`)
If implemented in a future phase, store in IndexedDB:
- `id` (UUID PK)
- `tripId` (UUID NOT NULL)
- `ownerId` (UUID NOT NULL)
- `entityType` (future approved offline-editable entity type)
- `action` ('create' | 'update' | 'delete')
- `clientRecordId` (UUID NOT NULL)
- `payload` (JSONB NOT NULL)
- `createdAt` (ISO Timestamptz)
- `syncStatus` ('pending' | 'syncing' | 'failed')
- `retryCount` (INTEGER NOT NULL DEFAULT 0)
- `errorMessage` (TEXT)

---

## 2. Proposed Synchronization Protocol
1. **Trigger**: Sync runs automatically when:
   - Connectivity returns (`window.addEventListener('online')`).
   - App resumes / regains focus (`document.addEventListener('visibilitychange')`).
   - User taps **"Sync Now"** in the Offline Readiness UI.
2. **Session Validation**: Before processing the queue, the client verifies that a valid Supabase Auth session exists.
3. **Idempotency & Replay**:
   - Mutations use client-generated UUIDs as primary keys.
   - The server processes mutations using `upsert` or revision checks to prevent duplicate inserts on retries.
4. **Conflict Resolution**:
   - Server-side validation applies mutations in timestamp order.
   - If a record was modified concurrently on another device, the server-side revision is checked. In simple scalar updates (e.g. packing checkboxes), the latest timestamp wins.
5. **UI Indicators**:
   - Shows badge with pending change count (e.g., *"3 offline edits pending sync"*).
   - Shows sync progress spinner during active upload and success/failure toasts.

Budget-specific status: the current Budget UI does not enqueue Cost allocation, exchange-rate, category, item, or expense mutations. It disables its amount controls offline and requires reconnection; therefore none of the protocol above is acceptance evidence for BUD-01 or BUD-02.
