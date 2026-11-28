# Batch 08 - Decorative stickers

User approved both generated sheets in place of the original 16-subject inventory. This package preserves both original 1536 x 1024 RGBA sheets and 36 individual 512 x 512 transparent PNG derivatives (18 per sheet). The sheets contain alternate bear designs: these are decorative artwork only, not replacements for the canonical Batch 01 Dubu mascot.

Individual stickers were isolated from the sheet alpha channels with seeded segmentation and background haze removal, then resized. They are raster artwork, not independent full-resolution masters or editable SVGs. Some neighboring white borders touch; separation may leave minor edge artifacts. Use the original sheets as source masters.

Extract at the travel-planner-v1 project root. Production paths are /decorations/stickers/<filename>.png. Use as optional decorative artwork; render labels and controls separately. Do not replace standard navigation icons. All artwork is AI-generated.

The JSON manifest records source crop coordinates, actual dimensions, hashes and paths.
