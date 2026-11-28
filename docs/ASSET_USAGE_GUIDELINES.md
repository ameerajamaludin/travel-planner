# Visual Asset Usage Guidelines

This document defines usage rules, contrast requirements, and mascot boundaries for all 100 visual assets in **Wunderlust**.

---

## 1. Mascot Source of Truth & Rules
1. **Batch 01 Authority**: Batch 01 (`public/mascots/dubu/`) is the **single canonical source of truth** for the Dubu mascot.
2. **No Redraws or Recoloring**: Never redraw, regenerate, or recolor the official Dubu bear mascot.
3. **No Substitute Bears**: The bear stickers in Batch 08 (`public/decorations/stickers/sheet-*-bear-*.png`) are decorative accessories only and **must never replace the canonical Dubu mascot**.
4. **Sizing & Accessibility**:
   - Render `dubu-avatar.svg` at 32px–64px for inline headers and chat avatars.
   - Render full pose PNGs (`dubu-welcome.png`, `dubu-happy.png`, etc.) at 96px–240px with `object-fit: contain`.
   - Provide meaningful `alt` text when the mascot communicates state (e.g. `alt="Dubu bear celebrating trip completion"`). Use `alt=""` for purely decorative placements.

---

## 2. Background Image Rendering & Contrast Rules
1. **Responsive Background WebPs**:
   - Mobile: Use `/images/winter/mobile/<id>.webp` (1080×1440).
   - Desktop: Use `/images/winter/desktop/<id>.webp` (1920×1080).
2. **Object Fitting**: Always render backgrounds with `object-fit: cover`.
3. **Contrast Scrims**:
   - Background photographs/illustrations must be rendered with an opaque card or backdrop contrast scrim (`glass-panel` or `rgba(41, 36, 61, 0.6)` dark scrim when using reversed white text/logos) to guarantee **WCAG AA contrast** for all overlay text.
4. **Performance**:
   - Lazy load non-critical backgrounds below the fold (`loading="lazy"`).
   - Preload only the active screen's hero background.

---

## 3. Brand Identity & Logo Application
0. **Official Name & Continuity**:
   - Use **Wunderlust** for public-facing UI, metadata, PWA installation/update language, generated document attribution, and accessible brand labels.
    - Preserve Dubu's identity, the shared `APP_TAGLINE` value used by the desktop sidebar, the current winter palette, and Outfit / Plus Jakarta Sans / Noto Sans KR typography. The landing-page headline is separate from the sidebar tagline.
   - Existing brand asset paths remain their documented integration paths while replacement Wunderlust logo artwork is supplied; do not substitute unofficial artwork.
1. **Header Placement**:
   - Desktop from 1024px: `public/brand/logo-horizontal.svg`.
   - Tablet from 712px through below 1024px: `public/brand/brand-symbol.svg` in the compact sidebar rail.
   - Mobile below 712px: `public/brand/wordmark.svg`.
   - Landing & Onboarding: `public/brand/logo-stacked.svg`.
2. **PWA Icons**:
   - Apple touch icon: `/icons/apple-touch-icon.png`.
   - Favicon: `/icons/favicon.svg`.
   - PWA Manifest: `/icons/icon-192.png`, `/icons/icon-512.png`, and `/icons/icon-maskable-512.png`.
3. **Initial Splash Artwork**:
   - Use `/brand/splash-screen-mobile.png` below `sm` and `/brand/splash-screen-tablet.png` from `sm` through below `lg`; do not render either at `lg` desktop widths. The approved splash assets must carry the Wunderlust presentation when artwork is replaced.
   - The root `AppSplashScreen` is visual-only for initial browser/PWA loading. It must preserve image proportions with `object-fit: contain`, use the full `100dvh` viewport with no gutters or scrolling, fade out over 250ms when the document is ready, and never block authentication, deep links, offline routing, or client-side module navigation.
   - Do not overlay copy, branding, loading indicators, controls, or regenerated artwork on either approved splash image.

---

## 4. Illustrations & Empty States
1. **Feature Cards**:
   - Use Batch 05 SVG feature illustrations (`/illustrations/features/feature-*.svg`) at 48px–80px on feature cards.
2. **Empty & Error States**:
   - Render Batch 06 illustrations (`/illustrations/states/empty-*.png` and `error-*.png`) at 160px–240px.
   - Accompany empty states with live HTML text (heading, message, and CTA button) rather than baking text into the image.
3. **Research Collection Covers**:
   - Render Batch 07 WebP covers (`/images/collections/collection-*.webp`) at 4:3 aspect ratio (`aspect-[4/3]`).
   - Note: `collection-christmas.webp` has a provisional cropped master with cream side margins.
