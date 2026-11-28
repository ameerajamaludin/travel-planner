# Project overview
Wunderlust is the official application name for this South Korea-only personal travel planning Progressive Web App (PWA) for ages 20–30.
The application operates on a **standalone, local-first offline PWA architecture** hosted on Vercel. All core travel planning data (Trips, Destinations, Segments, Budget Categories & Items, Bookings, Private PDF Documents as binary Blobs, Itinerary Days & Activities, Packing Checklist, Offline Travel Hub / Cached Records, Saved Research Wishlist, Chat History, and BYOK Credentials) is stored locally on-device using **IndexedDB via Dexie.js**.

The 4th navigation tab is promoted to the **Offline Travel Hub** (`/trips/[tripId]/offline`), giving travelers offline access to their full itinerary, booking tickets/PDF confirmations, packing checklist, and sync controls. Existing Research collections & wishlist items remain supported for data backward compatibility.

No mandatory authentication wall or Google OAuth sign-in is required. The app opens instantly to the local trip planner.
Dubu is a friendly beige bear with a grape-purple scarf who acts as a **hybrid travel assistant**:
- **Online Mode**: Full Gemini BYOK AI chat, grounded research, itinerary generation, and structured proposal cards (`ai_actions`).
- **Offline Mode**: Access to chat history, local IndexedDB queries, and rule-based travel responses. Clear visual indicator when internet connectivity is required.

The app supports Quick `.json` Backup (structured records) and Complete `.zip` Backup (structured records + binary PDF document attachments + checksum manifest) for cross-device travel data restoration.

Primary persona: young independent traveler. All demographic fields optional.

