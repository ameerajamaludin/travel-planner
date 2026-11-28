# Batch 03 — Korean winter backgrounds (complete)

## Status
Batch 03 is complete. All 12 planned winter scenes now have standalone, full-size source images. The previous low-resolution draft tiles have been replaced and are not included in this verified package. No Batch 04 work was performed.

## Install
Extract this ZIP at the existing `travel-planner-v1` project root and merge folders. This package adds or updates only the Batch 03 files under `design-source/`, `public/images/winter/` and `docs/`.

## Asset inventory
| ID | Source pixels | Usage |
|---|---:|---|
| seoul-winter-skyline | 1086 x 1448 | Home / Seoul trip hero |
| pyeongchang-snow-forest | 1086 x 1448 | Mountain trip and snow activities |
| gyeongbokgung-winter | 1086 x 1448 | Culture and history |
| seoul-christmas-lights | 1086 x 1448 | Festive itinerary and home |
| bukchon-snowy-hanok | 1254 x 1254 | Traditional architecture; Bukchon-inspired, not verified |
| cozy-korean-cafe | 1086 x 1448 | Cafe research and cozy content surfaces |
| winter-shopping-street | 1086 x 1448 | Shopping research |
| snow-resort-mountains | 1086 x 1448 | Snow activities |
| seoul-winter-night | 1086 x 1448 | Evening theme; blue hour rather than full night |
| korea-train-window | 1086 x 1448 | Transport and itinerary |
| winter-sunset | 1254 x 1254 | General winter hero |
| winter-clouds | 1086 x 1448 | Subtle chat or empty-state background |

## Technical notes
- All 12 standalone source PNG files exist and were verified before packaging.
- All 24 WebP exports decode correctly and match their required dimensions: mobile 1080 x 1440 and desktop 1920 x 1080.
- Mobile and desktop variants are optimized derivatives created from the standalone source artwork using cover crops and resampling. Desktop images are not separately generated wide masters.
- File hashes, byte sizes and paths are recorded in `docs/BATCH-03-ASSET-MANIFEST.json`.
- Use these images as decorative mood artwork only. They are AI-generated and are not verified photographs, weather evidence or documentary representations of specific places.

## Next.js usage
- Mobile: `/images/winter/mobile/<id>.webp`
- Desktop: `/images/winter/desktop/<id>.webp`
- Recommended rendering: `object-fit: cover`, with a soft gradient overlay for text contrast and lazy loading for noncritical screens.

## Verification summary
- ZIP build status: passed
- Source PNG verification: passed
- WebP decode verification: passed
- Manifest file generation: passed
- Preview sheet included: yes

## Scenes
1. Seoul winter skyline
2. Pyeongchang snow forest
3. Gyeongbokgung in winter
4. Seoul Christmas lights
5. Snowy hanok village
6. Cosy Korean cafe
7. Winter shopping street
8. Snow resort mountains
9. Seoul winter blue hour
10. Korea train window
11. Winter sunset
12. Winter clouds
