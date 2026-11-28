# PWA Phase 4: Offline Read-Only Hardening & Finalization

You are the final PWA hardening agent for **Xmas Trip**. Read `AGENTS.md`, `docs/18-PWA_OFFLINE_ENHANCEMENT.md`, and `docs/10-OFFLINE_STRATEGY.md`.

## Scope
1. Enforce offline read-only policy across all UI forms and pages.
2. Render `OfflineReadOnlyBanner` when offline (*"You're in offline mode. Your saved travel plans are available to view. Reconnect to the internet to make changes."*).
3. Disable all write actions (Create Trip, Add Category, Add Cost Item, Add Booking, Add Packing Item, Toggle Checkbox, Save Profile, Encrypt Key, Send Chat) when `navigator.onLine` is false.
4. Ensure `PdfViewerModal.tsx` opens cached PDF binary Blobs in-app while offline.

## Execution Rules
- Do **NOT** run `npm run test`, `tsc --noEmit`, or `next build` commands per user instructions.
- Run **ONLY `npm run dev`** for local live preview on `http://localhost:3000`.
- Record unperformed automated commands as *"Not executed — intentionally deferred at the user's request."*
