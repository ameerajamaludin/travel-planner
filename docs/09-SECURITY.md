# Security and Privacy Specification

## Local Storage & Encryption
1. **IndexedDB Local Data**: All travel data resides locally on the user's device in IndexedDB (`XmasTripDB`).
2. **BYOK Key Security**: BYOK Gemini API keys are encrypted on-device using AES-256-GCM before storage in `user_ai_credentials`. Keys are **never included** in public JSON exports, service worker pre-caches, or client logs.
3. **Private PDF Tickets**: Uploaded PDF documents are stored as binary Blobs in a dedicated `bookingDocuments` store. They are never uploaded to third-party public clouds without explicit user consent during AI document extraction.
4. **XSS & CSP Security**: Markdown rendering is sanitized. External links use `rel="noopener noreferrer"`.

