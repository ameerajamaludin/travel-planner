# Wunderlust — Batch 02: brand and PWA icons

Merge this archive into the existing travel-planner-v1 root. No app code or manifest configuration is included. Public assets are ready for integration review; source artwork remains under design-source.

## Design decisions
Wunderlust is the official product name. The actual Batch 01 avatar geometry is reused unchanged. The approved grape #7357D9 and lilac #E6DFFF are retained. The public and master `wordmark.svg`, `logo-horizontal.svg`, `logo-stacked.svg`, and `logo-reversed.svg` assets present `Wunderlust` directly in SVG using the established Outfit / Plus Jakarta Sans type treatment; preserve their documented view boxes, Dubu symbol placement, colour variants, and proportions. No font file is distributed. The welcome scene is original AI-generated decorative artwork, not a verified image of Seoul or weather. The bear in that scene may differ slightly from the exact vector avatar. The cover contains no text; overlay accessible live UI copy in the clear sky area. Do not use the reversed mark on pale backgrounds. No external scripts or references in the SVG files.

## Integration
Use `/brand/wordmark.svg` below 712px on mobile compact headers, `/brand/brand-symbol.svg` from 712px through below 1024px in the compact tablet sidebar rail, and `/brand/logo-horizontal.svg` from 1024px upward in the expanded desktop sidebar. Use `/brand/logo-stacked.svg` on a light welcome screen and `/brand/welcome-cover.webp` as a portrait hero. The desktop sidebar tagline comes from the shared `APP_TAGLINE` branding constant; preserve its current value and do not substitute the landing-page headline. For a dark background use `/brand/logo-reversed.svg` with sufficient contrast. PWA metadata, manifest naming, installation surfaces, update notices, and document attribution must present Wunderlust. `splash-screen-mobile.png` (852×1846) and `splash-screen-tablet.png` (992×1586) are initial browser/PWA splash artwork only: render the mobile asset below `sm`, the tablet asset from `sm` through below `lg`, and no splash at `lg` desktop widths. Preserve their proportions with `object-fit: contain`; never add text, controls, logos, or regenerated artwork. The browser favicon is `/icons/favicon.svg`. Apple touch icon is `/icons/apple-touch-icon.png`. Add 192 and 512 PNG icons with purpose any, and the dedicated 512 maskable icon with purpose maskable, when implementing the PWA manifest. Maskable art is centered inside the central 80% diameter safe circle. Apple icon has a full opaque square background. Actual browser/device installation testing remains pending.

## Provenance and review
Vector assets are derived from the existing original Dubu avatar; welcome illustration was generated for this project. Lato is distributed under the SIL Open Font License; only outlined wordmark art is included. No design-reference imagery or third-party photography is included. No claim of trademark clearance is made. Review branding and cover before deployment. Batch 03 is not included.

## Inventory
- `public/brand/brand-symbol.svg` — Mascot brand mark (1,010 bytes)
- `public/brand/logo-horizontal.svg` — Desktop header (5,807 bytes)
- `public/brand/logo-reversed.svg` — Dark photo overlay; use dark scrim (5,807 bytes)
- `public/brand/logo-stacked.svg` — Landing and onboarding (5,807 bytes)
- `public/brand/welcome-cover.webp` — Portrait login hero; place live text in upper sky (69,750 bytes)
- `public/brand/wordmark.svg` — Compact navigation (4,803 bytes)
- `public/brand/splash-screen-mobile.png` — Initial browser/PWA splash below `sm`
- `public/brand/splash-screen-tablet.png` — Initial browser/PWA splash from `sm` to below `lg`
- `public/icons/apple-touch-icon.png` — Apple home screen (5,565 bytes)
- `public/icons/favicon.svg` — Browser favicon (1,131 bytes)
- `public/icons/icon-192.png` — PWA manifest any (7,793 bytes)
- `public/icons/icon-512.png` — PWA manifest any (22,131 bytes)
- `public/icons/icon-maskable-512.png` — PWA manifest maskable (12,803 bytes)
