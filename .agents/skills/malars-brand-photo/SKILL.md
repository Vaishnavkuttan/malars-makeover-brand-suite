---
name: malars-brand-photo
description: Turns raw photos into finished, watermarked brand images for Malar's Makeover Studio. Use whenever the user supplies one or more raw images (or a folder) and asks to add, apply or "implement" the logo mark / butterfly mark / wordmark / full logo / brand watermark, brand the photos, or make them professional grade. Cleans the image (removes the AI-generator corner sparkle if present, light colour-safe finishing) then places the butterfly mark, or the butterfly + MALAR'S wordmark lockup, as a subtle semi-transparent watermark at full resolution, in the same spot on every photo of a set.
---

# Malar's brand photo finishing

Raw image(s) in -> clean, lightly retouched, watermarked image(s) out.
The brand standard is baked into the script, so results are identical every time.

## Brand standard (defaults - don't change unless the user asks)

| Setting | Value |
|---|---|
| Logo | `mark` = butterfly only (default). `horizontal` = butterfly + MALAR'S wordmark lockup |
| Opacity | mark 50% / horizontal 88% (thin tagline lettering needs it) - plus a faint soft shadow on the horizontal lockup so "MAKEOVER · STUDIO" stays readable |
| Width | mark 10.5% / horizontal 42% of image width |
| Position | Bottom-right preferred, margin 4.5% of width |
| Colour | Auto: cream+gold mark on dark areas, maroon+gold on light areas |
| Subject safety | Measures edge energy under the logo. If the subject, hair or jewellery would touch it, it tucks closer to the edge / shrinks slightly / tries another corner. It never covers the subject. |
| Consistency | For a set of photos it picks ONE spot that is clean in every image, so the whole set carries the logo in the same place (e.g. all top-right). |
| Resolution | Never reduced. Originals are never modified. |

## Which logo?

- User says "logo mark", "butterfly", "watermark" -> `mark` (default).
- User says "wordmark", "with the name", "full logo", "logo with text", "MALAR'S" -> add `--logo horizontal`.
- Unclear -> use `mark`, and offer the wordmark version in one line.

## Optional step 0: raw -> studio look

Only when the user asks to turn a raw/amateur photo into a studio-style shoot (new backdrop,
better light, "photoshoot", "professional grade" in the sense of re-lighting). Read
`references/studio-conversion.md` and follow it: build a Protect-List, use an image-to-image
tool if one is available (otherwise hand the user the ready prompt and wait for the result),
then run the fidelity check. Never run this step unprompted - generative passes can alter
the face, makeup and jewellery, which misrepresents a makeup studio's real work. Keep the
raw original, and continue with the steps below on the chosen result.

## Steps

1. **Collect inputs.** The user's raw images (files or a folder). Never edit the originals - work on copies, write results to a new output folder (default `branded/`).
2. **Run the script** (path is relative to the folder that contains this SKILL.md):

   ```bash
   python3 scripts/brand_photo.py <image-or-folder> [more...] -o branded
   ```

   If Python packages are missing: `pip install pillow numpy opencv-python` (add `--break-system-packages` if the environment requires it). OpenCV is optional but gives cleaner sparkle removal.

3. **Look at the result.** Open the outputs (and a zoomed crop around the logo) and confirm: the logo is visible but subtle, wordmark text is readable, it isn't touching the face/hands/jewellery, the position is the same on every photo, and no sparkle or smudge is left in the corner. The script prints `WARNING` if it couldn't find a clean spot - then try `--position tr` or `bl`.
4. **Deliver** the files named `<original>_branded.png` (add `--jpeg` for a web-ready 95%-quality JPEG too). Say in one line what was done to each image.

## Options (only when the user asks for a change)

| Want | Flag |
|---|---|
| Butterfly + wordmark lockup | `--logo horizontal` |
| Soft shadow behind logo | `--shadow 0.5` (0 = off) |
| Fainter / stronger mark | `--opacity 0.35` / `--opacity 0.65` |
| Smaller / larger mark | `--width 0.08` / `--width 0.14` (mark); `--width 0.32` / `--width 0.50` (horizontal) |
| Another corner / bottom-centre | `--position bl` (`br` `bl` `tr` `tl` `bc`) |
| Force a mark colour | `--variant light` or `--variant dark` |
| No retouching | `--enhance none` (default `light`; `medium` = a touch more punch) |
| Keep the generator sparkle | `--no-sparkle-removal` |
| Don't auto-move the mark | `--fixed-position` |
| Also export a JPEG | `--jpeg` |

## What "professional grade" means here

- Removes the visible AI-tool sparkle in the bottom-right corner, only when one is detected, on the user's own generated images.
- Light, colour-safe finishing: luminance-only auto-levels (no colour cast) and gentle sharpening. It is deliberately conservative so skin tones and gold jewellery stay natural.
- It does **not** upscale or do heavy retouching. If the user needs real super-resolution or skin retouching, say so and use another tool (for example an image-upscale tool if one is connected).
- Invisible provenance watermarks embedded by some AI generators are not affected by this skill; don't claim they are.

## Files in this skill

- `scripts/brand_photo.py` - the whole pipeline (sparkle removal -> finishing -> watermark)
- `resources/mark-light.png` / `mark-dark.png` - butterfly only, transparent (light = cream+gold for dark backgrounds, dark = maroon+gold for light backgrounds)
- `resources/horizontal-light.png` / `horizontal-dark.png` - butterfly + MALAR'S MAKEOVER · STUDIO lockup, same colour logic
- `references/studio-conversion.md` - optional raw -> studio prompts (Protect-List, direct and two-step), tips and fidelity checklist
- `scripts/install.sh`, `scripts/install.ps1` - copy this skill into Claude and Antigravity global skill folders

## If the brand files change

Replace the PNGs in `resources/` (keep the names, transparent background, tightly cropped). Nothing else needs editing.
