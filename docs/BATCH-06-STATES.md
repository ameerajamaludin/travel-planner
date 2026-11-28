# Batch 06 — Empty and error states

Extract at the existing project root. Eight individual transparent 1024 x 1024 PNG production candidates, eight self-contained editable SVG composition masters (512 viewBox), original mascot sources and preview. The SVG props and backdrops are editable vectors; the Dubu layer is embedded raster, copied byte-for-byte from Batch 01 production PNGs, scaled proportionally and positioned only. No mascot redrawing or recolouring. The decorations are custom vector constructions, not AI-generated imagery.

## Usage
Display around 160–240 CSS px with object-fit: contain. Decorative illustrations should have empty alt text when adjacent copy conveys the state. Render headings, actual error details and recovery controls in HTML, not in the artwork. Do not imply a network failure is an AI credential failure or vice versa. Never use an empty-state illustration in place of a loading indicator.

| Asset | Suggested message | Action |
|---|---|---|
| empty-trips | Where to next? | Create a Korea trip |
| empty-itinerary | Your adventure starts here. | Add an activity or ask Dubu |
| empty-bookings | Get your travel tickets ready! | Add a booking |
| empty-budget | Let's plan your travel money. | Set a budget |
| empty-packing | Ready, set, pack! | Add a packing item |
| empty-research | Save a little inspiration. | Save a link or recommendation |
| error-connection | We lost our connection. | Try again or open offline downloads |
| error-ai | Dubu needs a little help. | Retry or check AI settings |

## QA
Verified original ZIP mascot bytes, embedded data URI equality, PNG decoding, dimensions, alpha corners, file hashes and archive integrity. Visual preview provided for user approval. No Batch 07 assets included.
