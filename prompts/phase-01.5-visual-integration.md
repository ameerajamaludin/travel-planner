# Phase 1.5B: Visual Integration Implementation Prompt

You are the implementation agent for **Xmas Trip**. Read `AGENTS.md` and `docs/ASSET_INDEX.md` and `docs/ASSET_USAGE_GUIDELINES.md`. Work only on this phase. Do not add or change database schemas, auth logic, or backend services.

## Scope
Integrate all 100 approved visual production assets from `public/` into the existing Phase 1 application code to replace all remaining text/inline-SVG placeholders, generic logos, missing backgrounds, and placeholder empty states.

## Execution Checklist

1. **Brand & PWA Shell Integration**:
   - Update `Header.tsx` to use `/brand/logo-horizontal.svg` on desktop and `/brand/wordmark.svg` on mobile.
   - Update `src/app/layout.tsx` and PWA manifest to reference `/icons/favicon.svg`, `/icons/apple-touch-icon.png`, `/icons/icon-192.png`, `/icons/icon-512.png`, and `/icons/icon-maskable-512.png`.

2. **Landing & Auth Views (`/`, `/login`)**:
   - Replace landing page and login hero graphics with `/brand/welcome-cover.webp` and `/brand/logo-stacked.svg`.
   - Use `/mascots/dubu/dubu-welcome.png` for login and greeting panels.

3. **Onboarding Integration (`/onboarding`)**:
   - Upgrade `/onboarding` to render `/illustrations/onboarding/onboarding-welcome.webp` through `onboarding-ready.webp`.

4. **Trips Dashboard & Modal (`/trips`)**:
   - When no trips exist, render `/illustrations/states/empty-trips.png` with copy *"Where to next?"* and CTA *"Create a Korea trip"*.
   - Render `/mascots/dubu/dubu-with-luggage.png` inside the trip creation dialog.

5. **Trip Overview (`/trips/[tripId]/overview`)**:
   - Set hero card background image to `/images/winter/mobile/seoul-christmas-lights.webp` (or desktop equivalent) with a contrast scrim.
   - Replace quick navigation card icons with Batch 05 feature SVGs (`/illustrations/features/feature-itinerary.svg`, `feature-budget.svg`, `feature-wishlist.svg`, `feature-ai.svg`).

6. **Module Empty States & Placeholders**:
   - Itinerary (`/itinerary`): `/illustrations/states/empty-itinerary.png` + background `/images/winter/mobile/korea-train-window.webp`.
   - Budget (`/budget`): `/illustrations/states/empty-budget.png` + background `/images/winter/mobile/cozy-korean-cafe.webp`.
   - Saved (`/research`): `/illustrations/states/empty-research.png` + collection covers `/images/collections/collection-*.webp`.
   - Dubu Chat (`/chat`): `/mascots/dubu/dubu-avatar.svg` for avatar + background `/images/winter/mobile/winter-clouds.webp`.

7. **Verification Gate**:
   - Run `npm run typecheck`, `npm run test`, and `npm run build`.
   - Verify 0 errors before reporting completion.
