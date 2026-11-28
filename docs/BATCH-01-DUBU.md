# Batch 01: Dubu mascot assets

Extract this archive into the existing travel-planner-v1 repository root. It adds only asset directories and batch-specific documentation. No application code.

The approved reference is the flat beige bear, not the rejected plush rendering. Original generated expressions and standing image are retained unchanged in design-source/masters/batch-01-dubu. Avatar, luggage and snowman are hand-authored vector interpretations of the approved reference; SVG masters are included. These three are flatter than the generated poses and should receive visual approval before release.

## QA
Six original expression files were 1254 x 1254 RGBA. Happy and celebrating had significant translucent haze; alpha remapping and removal of tiny disconnected regions were applied to all seven generated images, followed by crop, uniform maximum 840px subject extent and centering in a 1024px square. All nine PNG deliveries are RGBA 1024 x 1024 and contain fully transparent pixels. The avatar is a genuine editable SVG. See the JSON for measured per-file details. Generated colors are approximate, not exact hex matches; the three vector interpretations use the approved palette. Happy and celebrating are visually similar jumping poses, but celebrating adds stars and motion marks. Offline uses decorative Z symbols and thinking a question mark, not captions. The images have been inspected on a light background; final user approval and dark-background QA are recommended before release.

## Usage
Use public/mascots/dubu/ paths from the manifest. Preserve aspect ratio; render avatar at 32–64px and full poses at 96–240px. Use alt text when meaningful; decorative images should have empty alt text. Do not use the labeled reference sheets inside the app. Respect reduced motion. No hotlinking.

## Provenance
Original AI-generated images from this project and locally authored vector interpretations. No third-party stock assets were included. Reference sheets are internal design guidance, not production files. No claim of third-party trademark clearance. Batch 02 is excluded.
