# Visual specification
Confirmed: Xmas Trip, ages 20–30, hybrid scenic photography and playful illustration, winter-only backgrounds, Dubu, standard bottom navigation, playful motion. Friendly but not childish or corporate. Use winter palette, not obligatory red/green Christmas styling.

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
| Dubu beige | #E5C6A3 |
| frosted | #F5F1FF |

Outfit headings, Plus Jakarta Sans body, Noto Sans KR fallback, Caveat optional decoration. Self-host licensed fonts or use appropriate licensed distribution. 4px spacing scale, 16px mobile padding, 16–24px cards, 12px inputs/buttons, 44px min targets. Light theme MVP. Test contrast WCAG AA; darken primary text/control color if needed. Never use color alone for state.

| Screen | Composition |
|---|---|
| Landing | Full-bleed snowy Korean illustration, gradient text overlay, Google sign-in |
| Onboarding | Dubu and illustrated background, conversational cards, review panel |
| Home | Scenic winter hero with overlaid trip name/dates, budget and days cards, essentials, Dubu CTA |
| Plan | Winter sky hero, day chips, timeline/calendar/map switch, activity cards, export |
| Budget | Matcha wallet illustration, additional funds, allocated/unallocated, separate prepaid, expandable categories |
| Bookings | Peach header, boarding-pass-inspired cards (no fake scannable code), PDF review |
| Packing | Lemon suitcase illustration, category progress, checkboxes |
| Saved | Strawberry photo collections, list/grid, source metadata and hearts |
| Dubu | Lavender clouds, mascot, conversation, Auto/Quick/Deep, simple spinner, source panel, typed cards |
| Settings | Neutral surfaces; key masked, usage, profile, privacy |
| Offline | Download selection, timestamp/status, remove files |

Use actual background art via CSS/optimized image layers, opaque cards for data. Images decorative when appropriate; meaningful photos alt text. No continuous snowfall except optional welcome effect. Motion: press 100–150ms, transitions 200–300ms, heart 250–350ms, celebration 600–1000ms. Reduced motion disables decorative movement. Accessible reorder buttons alongside drag. Safe-area padding, keyboard-safe chat composer, no horizontal overflow except intentional carousels. Breakpoints: 320–639 single column, 640+ wider cards, 768+ tablet, 1024+ sidebar, 1280+ optional AI panel.

Microcopy: My adventure, My travel money, Ready set pack, My winter wishlist, Ask Dubu. Critical labels stay explicit. Standard tabs Home/Plan/Budget/Saved/Dubu equally sized. UI states: skeleton, empty CTA, validation, retry, offline, pending/stale proposal, disabled/invalid key. AI renders allowlisted structured components, never arbitrary HTML.

References for inspiration only (not licensed assets):
- https://www.figma.com/community/file/1376535382783715290/travely-ai-trip-planner-premium-app-ui-kit
- https://dribbble.com/shots/27742727-AI-Trip-Planner-App-Store-Screenshots-Design
- https://www.threads.com/@uiyeasinarafat/post/DZhF6vvgdbG/intelligent-journey-planner-ui-kit-an-ai-powered-travel-planner-mobile-app/
