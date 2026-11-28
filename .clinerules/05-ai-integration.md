# 05-ai-integration
Follow docs/07, docs/08, and docs/16:
- **Dubu Hybrid Assistant**:
  - **Online Mode**: Gemini BYOK integration, AI chat, grounded research, itinerary generation, and structured proposal cards (`ai_actions`).
  - **Offline Mode**: Access to prior conversations, local IndexedDB queries, rule-based travel responses. Clear indicator when internet connectivity is required. No fake Gemini responses offline.
- Grouped proposals require explicit user UI approval before applying local database transactions.

