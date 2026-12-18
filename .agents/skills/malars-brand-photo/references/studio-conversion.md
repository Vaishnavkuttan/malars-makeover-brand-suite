# Raw photo -> studio look (optional step 0)

Use only when the user asks to convert a raw/amateur photo into a studio-style shoot
(new backdrop, better light). Needs a tool with **image-to-image** editing (Antigravity's
image tools, or a connected image model). If you have none, give the user the finished
prompt below and ask them to run it, then continue with `scripts/brand_photo.py` on the result.

Why this is a separate, optional step: every generative pass re-renders the face. Makeup,
lip/eye colour and jewellery can drift, which matters for a makeover studio whose real work
is the makeup. Keep the raw original. Prefer light relighting/background changes over
heavy regeneration, and always run the check at the bottom.

## 1. Build the Protect-List first

Look at the raw photo and write down what must NOT change. Use this template:

- Face: structure, expression, eye shape/colour, eyebrows, lip shape
- Skin: tone, natural texture (pores, fine hairs), no smoothing
- Makeup: eye look (liner, shadow colour), lip colour/finish, bindi, blush
- Hair: style, parting, flyaways, length
- Jewellery: each piece by name and position (maang tikka, jhumkas, necklace, bangles, waist belt)
- Outfit: colours and borders (e.g. lavender blouse with gold zari sleeves, deep purple saree, gold border)
- Pose and framing: head angle, hand positions, crop

## 2. Option A - direct image-to-image prompt

Attach the raw photo and paste (fill the brackets from the Protect-List):

```
Transform this raw photograph into a high-end editorial studio portrait while strictly
preserving the subject's exact facial features, skin tone, natural skin texture, hairstyle,
makeup ([eye look], [lip colour]) and every jewellery piece ([list]) and the outfit
([garment details]). Do not change the pose or crop.
Relight with soft, diffused studio key light from [same side as the raw photo's light] at
about 45 degrees and a subtle warm rim light to separate the subject from the backdrop.
Backdrop: smooth, softly blurred deep wine-maroon (around #4A0E17) with gentle tonal
variation and shallow depth of field, no objects, no text.
Shot on an 85mm f/1.8 portrait lens, natural colour grading, crisp focus on the eyes,
authentic pores and fine hair strands preserved, no plastic smoothing or beauty filter,
clean natural hair edges with no halos or cut-out fringing, 4:5 vertical.
```

## 3. Option B - two-step "vision-first" (when no image tool is connected)

Paste into Claude (or any vision model) with the raw photo attached:

```
Act as a commercial photography creative director. Analyse this raw photo.
1) List a strict Protect-List of visual details that must stay unchanged (facial structure,
   skin tone and texture, makeup, jewellery piece by piece, outfit, pose).
2) Write ONE tightly structured image-to-image prompt for [target generator] that replaces
   the background and flat/harsh light with a deep wine-maroon studio setup, specifying an
   85mm lens, key/fill light direction and ratio matching the raw photo, natural skin texture
   preservation, clean hair edges, and natural colour grading.
```

## 4. Tips

- Match the key-light direction to the raw photo, otherwise shadows on the face look wrong.
- Always say "85mm", "visible pores" and "no airbrushed gloss", or skin gets over-smoothed.
- Ask for "clean natural hair edges, no halos" - background swaps often leave ghosted fringes.
- Generate 2-4 variants and pick the one closest to the raw photo, not the prettiest.
- Keep the output at the highest resolution the tool allows, then run `brand_photo.py`.

## 5. Fidelity check before branding (do this every time)

Put the raw and the generated image side by side and confirm:

- [ ] Same face: eyes, nose, lips, jawline unchanged
- [ ] Same makeup: eye look and lip colour match the raw photo
- [ ] Same jewellery: every piece present, same shape and position
- [ ] Same outfit colours and borders
- [ ] Hands/fingers look natural (no extra or merged fingers)
- [ ] Hair edges clean: no ghosting, halos or cut-out fringes (zoom in on both sides)
- [ ] No text, logos or extra objects were added

If any box fails, regenerate or fall back to the raw photo with only the brand step.
Tell the user plainly which checks failed rather than delivering a drifted result.
