# Visual specification
Confirmed: **Wunderlust**, ages 20–30, hybrid scenic photography and playful illustration, winter-only backgrounds, Dubu bear mascot, standard bottom navigation, playful motion. Friendly but not childish or corporate. Use the established winter palette, not obligatory red/green Christmas styling. See `docs/ASSET_INDEX.md` for full 100-asset inventory.

| Token | Value |
|---|---|
| primary | #7357D9 |
| lilac | #E6DFFF |
| ink | #29243D |
| surface | #FFFFFF |
| canvas | #FFF9F0 |
| winter sky | #C5E7FF |
| peach | #FFC6B5 |
| matcha | #CDE8AD |
| lemon | #FFEB99 |
| strawberry | #FFCFE0 |
| danger | #E11D48 |
| danger strong | #BE123C |
| Dubu beige | #E5C6A3 |
| frosted | #F5F1FF |

Outfit headings, Plus Jakarta Sans body, Noto Sans KR fallback, Caveat optional decoration. Self-host licensed fonts or use appropriate licensed distribution. 4px spacing scale, 16px mobile padding, 12px inputs/buttons, 44px min targets. Light theme MVP. Test contrast WCAG AA; darken primary text/control color if needed. Never use color alone for state.

## Wunderlust brand usage

**Wunderlust** is the sole public product name. Replace legacy public-facing `Xmas Trip`, `XmasTrip`, and `Korea Trip Planner` copy in navigation, authentication, privacy, installation/update messages, PDF attribution, metadata, and PWA presentation with `Wunderlust`. Do not rename legacy IndexedDB/database identifiers solely for branding; these are migration-sensitive technical identifiers and require a separate data-migration decision.

- **Mobile below 712px:** use the compact Wunderlust wordmark in the top navigation; preserve the existing Dubu identity and mobile safe-area behavior.
- **Tablet from 712px through below 1024px:** use the compact brand symbol in the shared sidebar rail; do not introduce a second header mark.
- **Desktop from 1024px:** use the Wunderlust horizontal logo in the expanded sidebar; retain the existing shared `APP_TAGLINE` value unchanged. The landing-page headline is a separate composition and is not the sidebar tagline source.
- **Login and welcome:** use the stacked Wunderlust logo with the approved login/welcome artwork, keeping the established responsive compositions.
- **PWA/browser:** metadata title, Apple web-app title, manifest `name`/`short_name`, install UI, service-worker update copy, and PDF attribution use `Wunderlust`. Keep the established PWA icon sizes, splash breakpoints, safe-area behavior, and colour tokens.
- **Visual continuity:** preserve Dubu as the canonical beige bear with grape-purple scarf, the existing palette tokens, and Outfit / Plus Jakarta Sans / Noto Sans KR typography. Replacement wordmark/logo artwork must preserve its documented asset role and accessible alt text.

## Trip module spacing standard

For the approved responsive scope—**Trips, Overview, Itinerary, Budget, Offline, and Chat**—the mobile spacing standard below is the design-system source of truth. Use `TripModulePage`, `TripModuleSection`, and `TripCardStack` from `src/components/layout/TripModuleLayout.tsx` rather than module-specific outer spacing. The matching CSS custom properties are registered in `src/app/globals.css`. **Bookings and Packing are excluded from this spacing decision and retain their current documented layouts until separately approved.**

| Relationship | Token / utility | Value |
|---|---|---|
| Mobile page gutters | Module page/container | 16px horizontal padding |
| Module header → content | `TripModulePage` / `--trip-space-section` | 16px |
| Major section → major section | `TripModulePage` / `--trip-space-section` | 16px |
| Section heading → content card | `TripModuleSection` / `--trip-space-card` | 12px |
| Card → card | `TripCardStack` / `--trip-space-card` | 12px |
| Standard Trip data and form card padding | `tripModuleSpacing.cardPadding` / `--trip-card-padding` | 16px |
| Tightly related controls, labels, and metadata | `--trip-space-related-sm` to `--trip-space-related` | 4–8px |

The 16px mobile page-gutter, section-rhythm, and card/form-padding values supersede earlier 18px Itinerary-pilot requirements. The 12px card-to-card gap supersedes any earlier 12–16px mobile card-gap range. The separate 16px navigation gutter remains unchanged. Preserve intentional scenic/empty-state breathing room, but remove duplicated margins and unnecessary fixed heights. Module-specific grids, typography, imagery, and functionality remain unchanged. Interactive controls retain a minimum 44px touch target.

### Budget module (`/trips/[tripId]/budget`)
- **Empty State Alignment**: Reuses the canonical `EmptyState` component (`src/components/ui/EmptyState.tsx`) when categories equal 0. The card spans full module width aligned with the page header, removing previous `max-w-lg` constraint and circular image wrap. Retains Budget Dubu illustration (`/illustrations/states/empty-budget.png`), title ("Let's plan your travel money."), description ("Organise your budget into travel categories."), and primary "Add category" CTA action.

### Overview module (`/trips/[tripId]/overview`)

The Overview module integrates the shared design system tokens, responsive card grid, and component reuse patterns established by Itinerary and Trips:

- **Typography Mapping**:
  - Header: Main module title uses `TripModuleHeader` (`text-[24px]` font-bold) and `subtitle="Your trip at a glance"` (`text-xs font-normal text-ink/70`).
  - Hero Trip Title: Preserves display title font family and weight (`font-heading text-[clamp(1.5rem,4vw,2.25rem)] font-extrabold text-ink`) and badge (`text-[10px] font-extrabold uppercase text-white bg-primary`).
  - Navigation Card Titles: Reuse Itinerary activity heading style (`text-[16px] font-semibold text-ink leading-snug`).
  - Supporting Copy & Metadata: Reuse Itinerary activity supporting text style (`text-xs font-normal text-ink/70`).
  - Section Headings: Ask Dubu recommendation title uses Itinerary section title style (`text-[18px] font-semibold text-ink`).
  - Button Copy: Ask Dubu button reuses `AskDubuButton` component typography.

- **Spacing & Radius Standards**:
  - Page gutters: 18px mobile (`--trip-page-gutter: 1.125rem`), 24px tablet (`p-6`), 32px desktop (`p-8`).
  - Section gaps: 16px (`space-y-4`).
  - Card padding: 16px (`p-4`).
  - Card radius: 16px (`rounded-2xl`).
  - Card grid gap: 12px mobile (`gap-3`), 16px tablet & desktop (`min-[712px]:gap-4`).
  - Button height & radius: 48px height (`h-12`) and 14px radius (`rounded-[14px]`).
  - Icon-to-text gap: 12px (`space-x-3`).

- **Component Reuse & Navigation Cards**:
  - Registered shared `OverviewNavigationCard` (`src/components/trips/OverviewNavigationCard.tsx`) with right-facing chevron navigation indicator (`ChevronRight`), full-card clickability (`<Link>`), hover, pressed (`active:scale-[0.99]`), and keyboard focus states.
  - Reused `formatTripDates` (`18–27 Dec 2026`) and `formatMyr` (`Target: RM 5,000.00`) exported from `TripCard.tsx`.

- **Responsive Grid**:
  - Desktop (`≥1024px`): 4 equal-width columns (`min-[1024px]:grid-cols-4`).
  - Tablet & Mobile (`340px - 1023px`): 2 × 2 grid (`min-[340px]:grid-cols-2`).
  - Ultra-narrow (`<340px`): 1 column (`grid-cols-1`).
  - Dynamic trailing cards (e.g., odd item counts) span remaining row space. Equal height maintained across row elements.

- **Ask Dubu Recommendation Banner**:
  - Preserves canonical Dubu mascot illustration (`/mascots/dubu/dubu-welcome.png`).
  - Reuses outlined `AskDubuButton` (`mode="contextual"` with `Sparkles` icon) from Itinerary.
  - Right-aligned on desktop (`sm:w-auto`), wrapping full-width on mobile (`w-full sm:w-auto`), preserving AI chat route (`/trips/[tripId]/chat`).

### Trips dashboard (`/trips`)


The Trips dashboard uses a single route component with the shared `Card`, `Button`, `EmptyState`, `OfflineReadOnlyBanner`, and reusable `TripCard` (`src/components/trips/TripCard.tsx`). Its state rendering is mutually exclusive: loading shows `LoadingSpinner`; a failed list response shows an error card and never the empty state; a successful zero-item response shows the centered `EmptyState`; and one or more trips show the welcome banner, heading/action row, and responsive grid. Successful creation closes the dialog and refreshes the authoritative trip list, automatically changing the zero-trip state to the populated state. Existing trip deletion flows must refresh the list after success so a final deletion returns the route to this successful empty state.

| Trips viewport rule | 320–711px | 712–1023px | 1024px+ |
|---|---:|---:|---:|
| Page gutter | 16px | 24px | 32px |
| Page heading | 22px | 24px | 26px |
| Grid columns | 2 | 2 | 2 |
| Grid gap | 12px | 16px | 16px |
| Welcome banner | Content height | 120px | 128px |

- The populated banner uses `/mascots/dubu/dubu-welcome.png` with meaningful alt text and `object-contain`; it is hidden in loading, fetch-error, and successful-empty states.
- `TripCard` uses `/images/winter/mobile/seoul-winter-skyline.webp` below 712px and `/images/winter/desktop/seoul-winter-skyline.webp` from 712px, both in an edge-to-edge 16:9 `object-cover` region with rounded upper card corners. Shared card padding is explicitly reset at every breakpoint for this cover treatment; only the card text/content region has 16px padding. It owns dynamic status text, locale-safe trip-date formatting, MYR display (`RM 5,000.00`), and the overview link labelled `View trip →`.
- The successful-empty state uses `/illustrations/states/empty-trips.png` with `object-contain`, heading `Your adventure starts here`, its specified description, and exactly one primary creation action. The creation dialog uses `/mascots/dubu/dubu-with-luggage.png` with meaningful alt text.
- Trips creation actions are a documented specialized route control: 48px height and 14px radius, while preserving the shared `Button` variants, icon spacing, loading, disabled, focus, and offline behavior. The dialog is labelled with `role="dialog"`, `aria-modal="true"`, and its heading association.
- Keep `/trips` containers and grid children shrink-safe (`min-w-0`) with no page-level horizontal overflow. The shared app shell retains safe-area-aware mobile bottom-navigation clearance below 712px.
- The Trips grid uses two equal columns at every supported viewport. One trip occupies both columns; two trips render as a two-card row; three trips render as a two-card row followed by one full-width card; four trips render as a 2×2 grid; and every odd trip count makes its final card span both columns. The grid, full-width final cards, welcome banner, heading/action row, successful-empty state, and fetch-error state share the same full-width page-gutter boundary. Use a 12px gap below 712px and a 16px gap from 712px upward; never rely on fixed card widths or route-level maximum widths.

**Trips typography mapping:** reuse the Itinerary hierarchy for comparable elements: `Hello, traveller!` uses the `Trip Itinerary` heading treatment (24px semibold, bold from `md`); `My Korea Trips` uses the 18px semibold itinerary date-section heading; the trip count uses the 12px normal day/activity-count treatment; trip names use the 16px semibold activity-card-title treatment with `leading-snug`; dates and `View trip` use 14px normal activity supporting text; compact metadata labels remain 10px bold uppercase; and actions use the shared `Button` typography without route-local sizing overrides. Text must wrap rather than truncate when card titles or date ranges exceed available width.

## Approved mobile responsive baseline

**Status: Approved.** The primary mobile reference viewports are **iPhone 13 and iPhone 14**. Apply these rules from 320px upwards before introducing wider breakpoint enhancements. The **Itinerary module** (`/trips/[tripId]/itinerary`) is the pilot implementation module and establishes the rollout reference for the remaining trip modules.

| Requirement | Approved mobile standard |
|---|---|
| Scope | Applies to Trips, Overview, Itinerary, Budget, Offline, and Chat. Bookings and Packing are excluded pending a separate decision. |
| Page gutters | 16px horizontal padding on both sides of the page. |
| Full-width content | Content components fill the available width inside the 16px page gutters; do not add competing outer margins or fixed widths. |
| Card and form internals | 16px internal padding for standard data and form cards. |
| Card-to-card spacing | 12px gap. |
| Major section spacing | 16px gap. |
| Navigation gutters | 16px horizontal padding; navigation-specific safe-area handling remains required. |
| Touch targets | At least 44×44px for every interactive control, including icon-only controls. |
| Standard text buttons | Preserve the existing 48px button height and 14px button radius; do not reduce these visual dimensions when adapting layouts. The 44px rule remains the minimum interaction target. |
| Navigation safe areas | Fixed top and bottom navigation must include `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)` respectively. Page content must reserve bottom clearance for the bottom navigation plus its safe-area inset. |
| Horizontal overflow | No unintended page-level horizontal overflow. Fix width, `min-width`, and flex/grid shrink constraints at their source. Localized intentional scrolling remains permitted for controls such as date selectors and tab bars. |

### Mobile layout implementation rules

- Use full-width, shrink-safe containers (`min-w-0` for flex/grid children where necessary) inside the page gutter. Do not rely on global `overflow-x-hidden` to conceal layout defects.
- Keep intentional nested horizontal scroll areas local to the control that needs them; they must not create a page-level scrollbar.
- Keep fixed navigation above device safe areas and reserve enough content padding that the final card, form action, or empty-state action is never covered.
- Preserve existing iPad, tablet, and desktop composition from the 768px breakpoint upward unless a module-specific approved change says otherwise.
- For viewport-bounded mobile dialogs or sheets, use available dynamic viewport height, safe-area padding, internal vertical scrolling, and accessible focus/dismissal behavior so forms remain usable with the on-screen keyboard open.

### Mobile bottom navigation

Use the existing reusable `BottomNavigation` for approved responsive rollouts rather than creating module-local navigation. Below 712px, render exactly five equal-width direct destinations in this order: **Home**, **Plan**, **Budget**, **Offline**, and **Dubu**. Each destination must retain its established route, centered icon/label alignment, visible active-route treatment, keyboard focus ring, and a minimum 44px touch target.

The bar is fixed at `z-40`, includes `env(safe-area-inset-bottom)` in its bottom padding, and the app shell reserves content clearance above it. Mobile dialogs remain above it at `z-50`. When `visualViewport` detects the software keyboard, hide the bar so focused fields and modal actions are not obscured. Preserve tablet, iPad, and desktop navigation from the 712px breakpoint upward.

### Shared responsive top navigation

`AppHeader` is the sole protected app-shell header adapter. It renders the approved `TopNavigation` below 712px for **Trips, Overview, Itinerary, Budget, Offline, and Chat**, while the established `Header` remains visible from 712px upward. Do not render `Header` directly from the app layout or add route-local top headers.

The mobile top navigation keeps its 16px horizontal gutters and safe-area top padding. It retains the existing all-trips link, active-trip switcher, online/offline indicator, PWA installation action, profile settings, and sign-out action. The 712px handoff preserves the existing iPad, tablet, and desktop header/sidebar composition.

### Tablet and desktop sidebar navigation

Use the existing shared `DesktopSidebar` from **712px upward**, including Galaxy Tab S4 portrait (712×1138), iPad/tablet layouts, and desktop in either orientation. From 712px through below 1024px, retain its compact icon rail; from 1024px upward, retain the expanded icon-and-label sidebar. The existing mobile top and bottom navigation remain below 712px only.

Sidebar links share one navigation style contract: inactive links have a transparent background with neutral `text-ink/80` icon/text; hover uses `bg-lilac/30`; the active route uses `bg-lilac/70`, `text-primary`, and semibold text. Use `aria-current="page"` and the visible `focus-visible` primary ring with offset for keyboard navigation. Route matching must mark only the current module. Preserve existing destinations, iconography, labels, compact/expanded spacing, and the Ask Dubu `Sparkles` destination/behaviour.

### Initial app splash screen

Use the root-level `AppSplashScreen` only during the initial browser or standalone-PWA load. It is a visual overlay, not an authentication or route-loading gate: it must not alter Supabase authentication, redirects, deep links, offline access, or module navigation. It uses `/brand/splash-screen-mobile.png` below `sm` and `/brand/splash-screen-tablet.png` from `sm` through widths below `lg`, including iPad portrait; it is not shown at `lg` and wider desktop widths, including iPad landscape at desktop width. Render it at `100dvh` with zero gutters, no scrolling, and `object-contain` so the approved portrait artwork is never stretched in portrait or landscape. Dismiss when the document is ready with a 250ms fade-out; do not add a timer, logo, text, spinner, buttons, or repeat the splash during client-side navigation.

### Mobile login viewport fit

The `/login` page has an approved mobile-only composition below `md`; preserve the established tablet and desktop layout from `md` upward. It uses `/brand/login-cover-mobile.png` as the decorative portrait hero above a white login panel with 28px rounded top corners, 16px horizontal gutters, centered wordmark/copy, and the existing Google OAuth handler.

- Size the mobile composition to the available dynamic viewport after safe-area insets (`100dvh`); do not use a content-driven minimum page height that creates standard-viewport scrolling.
- Use a shrink-safe 3:2 grid: the illustration receives three flexible shares and the white panel two, creating the 60:40 iPhone 13/14 (390×844) reference composition. The panel has a 272px minimum so short screens yield hero height before sign-in access. Support widths down to 320px using available-width controls; do not force a 320px `min-width`, which would create horizontal overflow below that width.
- The Google button remains full width, 48px high, and pill shaped. The privacy notice and Privacy Policy link must be initially visible at standard iPhone 13/14, iPhone SE, Pixel 9, and 320px-wide layouts.
- Keep all content shrink-safe (`min-w-0`, available-width controls); do not introduce fixed page widths, page-level horizontal clipping, or global overflow suppression.
- The login panel may scroll only when its real content exceeds its available space, such as browser text enlargement, an authentication error, or unusually constrained viewport height. Standard supported viewports must not show vertical or horizontal scrolling.

### Desktop login split screen

At `lg` and wider, `/login` uses approved Option B: a centred, two-column container on a unified soft-lavender page background. The container is up to 1120px wide, has 24px outer corners, and uses a 48:52 illustration-to-login ratio. The left region uses `/brand/login-cover-tablet.png` with `object-cover object-center`, preserving Dubu without stretching and eliminating contained-image gaps. The right region is a plain white surface with vertically and horizontally centred login content, 48px internal gutters, and a 400px maximum content width. Do not wrap desktop login content in additional cards or add decorative borders or shadows. The shared `AppSplashScreen` is already absent at `lg` and wider; preserve its existing mobile and tablet behavior below that breakpoint. The Google OAuth handler remains unchanged.

### Tablet login orientations

From `md` through below `lg`, `/login` is sized to the safe-area-adjusted dynamic viewport with shrink-safe grid children. In portrait, use `/brand/login-cover-desktop.png` as an edge-to-edge 55% illustrated hero with `object-cover object-center`; remove cream canvas treatment and external image gutters. The remaining white login panel is full width with 28px rounded top corners, 32px content gutters, and centred content capped at 400px. In landscape, use a 50:50 split-screen with `/brand/login-cover-tablet.png` on the left using `object-cover object-center` and the white authentication surface on the right. These cover crops preserve proportions without distortion, avoid image gaps, and allow panel scrolling only when real content overflow requires it. Preserve existing Google OAuth behavior and the approved mobile/desktop layouts.

### Login content standard

Use the existing `/brand/wordmark.svg`, `font-heading` (Outfit), and body font tokens for all login breakpoints. Copy is fixed as: heading **“Welcome to your next adventure.”**, description **“Plan your trip and keep every detail together with Dubu.”**, and Google CTA **“Continue with Google”**. The heading is 26px on mobile, 32px on tablet, and 36px on desktop; the description is 14px on mobile and 16px on tablet/desktop. Maintain a 10px heading-to-description gap and 24px description-to-button gap. Keep the official multicolor Google logo and existing Google sign-in loading state. Use the `login-cover-mobile`, `login-cover-tablet`, and `login-cover-desktop` assets only for their respective login layouts; never use splash-screen assets as login covers.

The login action has a synchronous in-flight guard as well as its disabled loading state, preventing duplicate Google OAuth requests before React re-renders. On a callback failure, `/login?error=auth_failed` displays a retryable inline error. After a successful server-side OAuth code exchange, redirect directly to `/trips`; do not perform optional last-trip database lookup work in the callback critical path. Existing protected-route and API session verification remains unchanged.

### Cardless mobile module-header variant

`TripModuleHeader` supports a reusable `mobileVariant="cardless"` presentation for explicitly approved module rollouts. It removes the frosted banner card only below the `md` breakpoint; the existing illustrated, bordered header remains unchanged from `md` upward. The first approved use is **Itinerary only**.

For the cardless mobile presentation, retain the parent module container's 16px page gutters and 16px section rhythm. Render a left-aligned textual back control with an arrow and a minimum 44px touch target, then place the existing illustration and module title on one row. Use a 24px, 600-weight title; place the 14px description below that row; and place contextual actions below the description, left aligned. Reuse the contextual `AskDubuButton` with its existing `Sparkles` icon and outline styling. The approved Itinerary mobile-header call site uses a 48px height and 14px radius below `md`, reverting to the shared action dimensions from `md` upward. Do not enable this variant for other modules without explicit approval.

### Itinerary mobile Timeline date selector

For the approved Itinerary-only mobile Timeline selector, use the existing horizontal date rail within an 18px horizontal boundary (a 2px inset from the shared 16px module gutter). Below `sm`, show a left-aligned 14px month/year label, remove the previous/next arrow controls, and use 52×66px date tiles with an 8px gap. Preserve the existing selection semantics, trip-date bounds, keyboard-accessible buttons, and activity-dot indicators.

When the rail exceeds its available width, display the synchronised custom scrollbar 8px below the tiles: 5px height, fully rounded `#E8E0F3` track, and fully rounded `#9579DE` thumb. Native swipe scrolling and custom-thumb dragging must update the same scroll position; selecting a date must bring its tile into view. Hide the custom scrollbar when there is no overflow. The `sm` and wider selector, including its existing previous/next controls and tile dimensions, remains unchanged.

### Itinerary view switcher width

The Itinerary-only Timeline, Calendar, and Map switcher must align exactly with the left and right edges of the `Trip Itinerary` header on mobile and desktop. Its parent uses the available module content width (`w-full min-w-0`), and the three existing `flex-1` controls remain equal one-third columns with centered icon and label content. Preserve the existing colour, typography, height, rounded corners, internal spacing, and interaction states. Retain the existing constrained tablet presentation from `sm` to below `md`; remove the width cap only at mobile and `md` desktop widths. The switcher must remain shrink-safe and must not introduce page-level horizontal overflow.

## Shared empty-state component

Use `EmptyState` from `src/components/ui/EmptyState.tsx` for empty, unavailable, and Coming Soon states that follow the approved Itinerary treatment. It is also registered through `src/components/ui/index.ts`.

The component accepts `illustration`, `illustrationAlt`, `title`, optional `description`, optional `supportingText`, optional `action`, and optional `className`. It standardises the frosted scenic card, centered 112px illustration, 16px semibold title, 12px supporting copy, 40px vertical card padding, 16–24px responsive horizontal padding, and 12px internal content rhythm. Actions stack on mobile and align horizontally from the `sm` breakpoint. Use meaningful mascot alt text when Dubu communicates state and an empty alt string only for decorative illustrations.

### Trip Budget currency amount input

Use `CurrencyAmountInput` from `src/components/ui/CurrencyAmountInput.tsx` for Trip Budget amount controls. It is registered through `src/components/ui/index.ts` and composed by `CurrencyAmountSlider` when `inputLayout="combined"`. The control places the RM/₩ selector, vertical divider, and numeric field inside one `rounded-xl` border matching the Currency converter input. It uses a consistent 44px height, aligned 12px horizontal padding, visible focus ring, and shared disabled styling. Currency conversion, slider synchronization, and persistence remain owned by the existing `CurrencyAmountSlider` handlers.

## Action button system

Use the shared `Button` component in `src/components/ui/Button.tsx` for text actions instead of recreating primary, secondary, outline, ghost, or destructive buttons with raw `<button>` markup. The Trip Budget category form footer is the visual and hierarchy baseline for form actions. Itinerary's compact module-header `Ask Dubu` action is the reference for contextual AI navigation.

### Existing shared button contract

`Button` in `src/components/ui/Button.tsx` supports `primary`, `secondary`, `outline`, `ghost`, and `danger` variants; `sm`, `md`, and `lg` sizes; native button attributes; configurable labels; leading and trailing icons; disabled state; focus-visible treatment; pressed feedback; `isLoading`/`loading`; operation-specific loading labels; stable loading dimensions; and optional full-width rendering. The canonical small action baseline is the Budget `Add category` button beside `Already paid`: body font (Plus Jakarta Sans), 14px semibold text, 44px height, 12px (`rounded-xl`) radius, 16px horizontal padding, a 16px icon, and 6px icon-to-text spacing. All variants, including ghost Cancel, retain these dimensions and typography while changing only their approved colour, border, shadow, and interaction treatment. New work must preserve a minimum 44px interactive target, a visible keyboard focus ring, an explicit disabled state, and reduced-motion support. Avoid overriding shared height, typography, radius, colors, padding, or icon gap at individual call sites unless a documented specialized control requires it.

| Context | Variant | Height | Typography | Icon guidance |
|---|---|---:|---|---|
| Form submit | Primary | 44px | 14px semibold | Optional 16px leading icon |
| Form secondary submit | Outline | 44px | 14px semibold | Optional 16px leading icon |
| Form cancel | Ghost | 44px | 14px semibold | Usually no icon |
| Module create action | Primary | 44px | 14px semibold | 16px `Plus` icon |
| Contextual Ask Dubu | Outline | 44px | 14px medium or semibold | 14–16px `Sparkles` icon |
| Ask Dubu generation action | Secondary | 44px | 14px semibold | 16px `Sparkles` icon |
| Destructive confirmation | Solid danger | 44px | 14px semibold | Optional 16px `Trash` icon |
| Icon-only action | Contextual variant | 44×44px | N/A | 16–18px icon and required accessible label |
| Suggestion chip | Specialized chip | Minimum 44px target | 12–14px semibold | Optional contextual icon |

### Edit and delete icon-button exception

Existing icon-only Edit (`Edit2` pencil) and Delete (`Trash2`) controls are explicitly excluded from the shared text-action button standard and from any future generic `IconButton` migration. Preserve their established module styling exactly: existing icon, 16px icon size, colour, hover colour, `p-2` padding, 44×44px minimum target, `rounded-xl` radius, placement, focus-visible ring, disabled treatment, accessible label/title, and interaction behavior. Do not convert these controls into text buttons, increase them to a 48px height, apply a 14px radius, or restyle them to match primary, outline, ghost, or danger text buttons.

This exception applies across all existing and future modules. New card-level Edit and Delete actions must follow the established local icon-only pattern used by Trip Budget categories and Itinerary activities unless a later explicit product decision supersedes it. Delete icon buttons remain triggers for the existing inline confirmation flow; they must not bypass, replace, or alter the confirmation card, Cancel action, destructive confirmation action, loading state, offline handling, or deletion behavior. The shared solid `danger` variant remains appropriate for the full-text destructive confirmation button after the icon-only Delete trigger is activated.

### Form action baseline

Follow the Trip Budget category form footer for create and edit forms:

- Place actions after a `border-t border-lilac/30` divider with 12px top padding.
- Right-align actions, allow wrapping on narrow screens, and use an 8px gap.
- Order actions from lowest to highest emphasis: ghost Cancel, optional outline secondary submit, primary submit.
- Use `Cancel`, `Save & add another`, and `Save [object]` or `Save changes` as the standard action pattern.
- Keep loading and disabled controls dimensionally stable. Loading labels should describe the operation, such as `Saving category…`, rather than using a generic label where practical.
- Write actions that require connectivity must expose the module's existing offline-disabled behavior. Navigation and supported offline actions remain available.

### Icon, spacing, and wording rules

- Standard CTA icons are 16px; dense contextual icons may be 14px. Do not mix sizes for equivalent actions.
- Use a 6px gap between icon and label through the shared component API rather than caller-supplied `mr-*`, `space-x-*`, or `gap-*` utilities.
- Budget `Add category`, `Save category`, `Save changes`, `Save & add another`, and `Cancel`, plus their Itinerary equivalents `Add activity`, `Save activity`, `Save changes`, `Save & add another`, and `Cancel`, must all use the canonical small action baseline without local typography, height, radius, padding, or spacing overrides. Itinerary create actions use a 16px Plus icon; primary save actions use a 16px Check icon; Cancel remains iconless and borderless through the ghost variant.
- Use `rounded-xl` for standard buttons and icon buttons. Reserve pill or `rounded-2xl` treatments for documented specialized controls.
- Use sentence case consistently: `Add activity`, `Save category`, `Save changes`, `Ask Dubu to draft`.
- Module creation actions use `Add [object]`; form submissions use `Save [object]`; edit submissions use `Save changes`.
- AI navigation uses `Ask Dubu`. AI generation may use an explicit outcome such as `Ask Dubu to draft`.
- Destructive confirmations should name the object when space permits, such as `Delete activity`, and must not rely on color alone.

### Ask Dubu action standard

The Itinerary module-header action is the canonical compact Ask Dubu reference: an outline 44px action with a primary `Sparkles` icon that navigates to `/trips/[tripId]/chat`. Use the same treatment in other Trip module headers. Ask Dubu navigation remains available offline because the hybrid assistant supports prior conversations and rule-based offline responses; the destination must clearly indicate when Gemini or internet connectivity is required.

Use three semantic Ask Dubu presentations:

- `contextual`: outline module-header action labeled `Ask Dubu`.
- `draft`: secondary action labeled for the generated outcome, such as `Ask Dubu to draft`.
- `featured`: primary CTA inside a dedicated Dubu promotional card; retain the `Sparkles` icon and explicit label.

Do not independently vary Ask Dubu between outline, secondary, primary, iconless, and differently sized treatments without one of these semantic contexts.

### Recommended reusable component architecture

Use the implemented action components while keeping domain handlers in their modules:

- `Button` (`src/components/ui/Button.tsx`): authoritative text-button primitive with tokenized variants and sizes, leading/trailing icon slots, stable loading content, operation-specific loading labels, and optional full-width behavior.
- `IconButton`: optional shared primitive for other icon-only controls, with a required accessible label and standardized target, focus, hover, active, disabled, and tooltip behavior. It must not absorb or restyle the excluded pencil Edit and trash Delete controls.
- `ButtonLink`: navigation counterpart to `Button`, avoiding nested `Link` and `button` markup and manually styled CTA links.
- `FormActions` (`src/components/ui/FormActions.tsx`): Budget-baseline divider, spacing, wrapping, ordering, and responsive alignment for Cancel/secondary/submit actions.
- `ModuleActionButton`: standardized compact Trip module and section-header action for Add, Settings, and similar contextual commands.
- `AskDubuButton` (`src/components/ui/AskDubuButton.tsx`): trip-aware navigation with `contextual`, `draft`, and `featured` presentations and consistent `Sparkles` iconography.
- `InlineDeleteConfirmation`: shared Itinerary/Budget rose confirmation card with alert copy, error slot, Cancel action, destructive submit, loading, and offline handling.
- `SuggestionChip`: specialized prompt action with visible focus, minimum touch target, disabled state, and reduced-motion behavior.

Raw `<button>` elements remain appropriate for semantic controls such as tabs, disclosure triggers, range controls, specialized chips, and the excluded icon-only pencil Edit and trash Delete actions. Repeated visual CTA implementations, other icon-only actions, form footers, destructive confirmations, and styled navigation links should use or extend the shared action architecture.

### Required interaction states

Every reusable action must define default, hover, focus-visible, active/pressed, disabled, and loading states. Write actions must also account for offline-disabled behavior. Retry and failure feedback belong to the containing interaction. Preserve button dimensions while loading, provide accessible names for icon-only controls, and avoid `transition-all` when a narrower transition can provide the intended feedback.

| Screen | Composition & Visual Assets |
|---|---|
| Landing | `/brand/welcome-cover.webp` portrait hero, `/brand/logo-stacked.svg`, Google sign-in |
| Onboarding | Batch 04 v2 artwork (`/illustrations/onboarding/onboarding-{welcome,ai,trip,budget,ready}.webp`), review panel |
| Home | `/images/winter/{mobile,desktop}/seoul-christmas-lights.webp` hero, trip name/dates, Dubu CTA |
| Plan | `/images/winter/{mobile,desktop}/korea-train-window.webp` background, timeline/calendar/map switch, activity cards |
| Budget | Reusable `TripModuleHeader` (`/illustrations/features/feature-budget.svg`) and Itinerary design-system patterns. Reuse Itinerary's `CurrencyAmountSlider`: `variant="card"` for Cost allocation and `variant="row"` for category targets, with synchronized range/input controls, RM/₩ display toggle, RM10/equivalent-KRW slider steps, online auto-save after 500 ms, commit on blur/pointer release/supported keyboard actions, and visible Offline/Failed + Retry state. Mobile uses one combined financial card (Left to allocate + Cost allocation) and a collapsible currency converter; `sm` uses two financial columns with the converter wrapped below; `lg` uses three compact columns. Category controls stack on mobile and align horizontally on wider screens. Deletion swaps the category card for the Itinerary-style inline confirmation (`AlertCircle`, `bg-rose-50/80`). Over-allocation remains permitted and shows a compact red warning. Converted amounts use `≈ ₩264,000` without a trailing `KRW` suffix. |
| Bookings | Peach header, boarding-pass cards, `/illustrations/features/feature-bookings.svg`, PDF review |
| Packing | `/illustrations/features/feature-packing.svg`, category progress, checkboxes |
| Saved | `/images/collections/collection-*.webp` 4:3 covers, list/grid, source metadata and hearts |
| Dubu | `/images/winter/{mobile,desktop}/winter-clouds.webp` background, `/mascots/dubu/dubu-avatar.svg` chat avatar, Auto/Quick/Deep, source panel |
| Settings | Neutral surfaces; key masked, usage, profile, privacy |
| Offline | Download selection, `/illustrations/features/feature-offline.svg`, timestamp/status, remove files |

Use actual background art via CSS/optimized image layers, opaque cards for data. Images decorative when appropriate; meaningful photos alt text. No continuous snowfall except optional welcome effect. Motion: press 100–150ms, transitions 200–300ms, heart 250–350ms, celebration 600–1000ms. Reduced motion disables decorative movement. Accessible reorder buttons alongside drag. Safe-area padding, keyboard-safe chat composer, no horizontal overflow except intentional carousels. Breakpoints: 320–639 single column, 640+ wider cards, 768+ tablet, 1024+ sidebar, 1280+ optional AI panel.

Microcopy: My adventure, My travel money, Ready set pack, My winter wishlist, Ask Dubu. Critical labels stay explicit. Standard tabs Home/Plan/Budget/Saved/Dubu equally sized. UI states: skeleton, empty CTA, validation, retry, offline, pending/stale proposal, disabled/invalid key. AI renders allowlisted structured components, never arbitrary HTML.
