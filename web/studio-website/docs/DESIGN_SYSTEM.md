# Design System — Malar's Makeover Studio

> This document translates the approved brand direction into practical website design rules. The official logo guide and owner-approved assets remain the authority for logo artwork and brand identity.

## 1. Experience and visual direction

The website should communicate refined bridal artistry, warmth, confidence and trust. The design direction established in project discussions is **editorial elegance**, supported by **Swiss-inspired structure** and restrained **Victorian details**. Editorial is the primary style; the other influences should support hierarchy and ornament sparingly, not compete with it.

Design principles:
- Elegant, calm and premium, but never difficult to read.
- Strong hierarchy and generous whitespace.
- Real photography carries emotional impact; UI should frame it.
- Clear information architecture and conversion actions.
- Consistency across desktop and mobile.
- Ornament is purposeful and restrained.
- Function takes precedence over decorative effects.

Avoid generic salon-template styling, excessive floral decoration, noisy backgrounds, multiple unrelated design styles, heavy gold gradients, dense cards and animation that delays access to content.

## 2. Brand colour tokens

| Name | Hex | Use |
|---|---|---|
| Bridal Ivory | `#FAF6F0` | Primary light canvas, soft neutral backgrounds |
| Imperial Gold | `#D4AF37` | Restrained highlight and accent |
| Royal Maroon | `#4A0E17` | Strong brand ground, headings and primary actions |
| Deep Antique Gold | `#8A6A12` | Darker gold accent where contrast is required |

Suggested CSS variables (adapt to the existing theme rather than creating duplicates):

```css
:root {
  --color-bridal-ivory: #FAF6F0;
  --color-imperial-gold: #D4AF37;
  --color-royal-maroon: #4A0E17;
  --color-deep-antique-gold: #8A6A12;
}
```

Add neutral text, surface, border, muted and focus tokens only after contrast testing. Do not assume gold text is readable on ivory. Brand colours never override accessibility requirements.

## 3. Typography

The supplied brand direction identifies:
- **Cinzel** for brand/display use.
- **Montserrat** for supporting and functional typography.
- Cormorant Garamond has appeared in earlier design exploration as a possible editorial display/supporting font; use it only if it is already approved and loaded consistently. Do not silently replace the established pairing.

Rules:
- Display serif for selected hero and section headings, not every paragraph.
- Montserrat or another approved readable sans-serif for body, forms, labels and navigation.
- Maintain a deliberate responsive type scale.
- Use comfortable line-height and readable line lengths.
- Avoid long uppercase text and excessively tracked small text.
- Use semantic heading levels; do not choose heading tags only for their visual size.

## 4. Logo placement

Use the official logo files in the repository's brand asset pack. Do not recreate the logo with text/CSS, distort, crop, skew, recolour or apply unapproved effects.

The brand guide/project notes specify:
- Minimum clear space: 0.1X on all sides, as defined by the official guide.
- Minimum digital width: 120px.
- Minimum print width: 30mm.

Use the correct supplied logo variant for its background and preserve contrast. Consult the actual logo guide for the definition of X and variant-specific rules.

## 5. Layout, grid and spacing

- Use a consistent max-width content container and responsive side gutters.
- Use a clear editorial grid for hero, services, lookbook and package content.
- Keep paragraph measure comfortable; avoid long full-width text.
- Establish a spacing scale and reuse it.
- Separate sections with whitespace and hierarchy, not excessive decoration.
- Keep important actions visible without covering content.
- Ensure mobile layouts reflow naturally and do not rely on hover.

Do not introduce a second design-token system if the application already has usable tokens. Inspect existing CSS and consolidate carefully only after an audit.

## 6. Component patterns

Maintain a consistent design language for:
- Header, desktop navigation and mobile menu.
- Primary, secondary and text-link actions.
- Section headings and dividers.
- Service cards.
- Portfolio/lookbook tiles and optional filters.
- Package comparison cards.
- FAQ disclosures.
- Form fields, date/time controls and validation.
- Booking summary and contact/WhatsApp actions.
- Footer/contact links.
- Toasts, loading and feedback states.

Use semantic HTML. Links navigate; buttons perform actions. Avoid clickable generic containers when native controls are appropriate.

## 7. Responsive behaviour

Use mobile-first implementation. Test narrow phones, common tablet widths and desktop.

Acceptance:
- No unintended horizontal page overflow.
- Navigation remains usable with touch and keyboard.
- Cards stack in a meaningful order.
- Package comparison remains understandable on small screens.
- Touch targets have adequate size and spacing.
- Sticky UI never obscures focused controls or headings.
- Image crops preserve the important subject.
- Text and buttons do not overlap decorative elements.
- Layout remains usable at 200% zoom.

## 8. Photography and visual assets

**Non-negotiable owner instruction: do not generate AI images of brides, models or makeup clients.**

Use:
1. Genuine client work with explicit permission.
2. Genuine model/editorial images supplied by the owner with rights cleared.
3. Real artist, studio, process or product images.
4. Neutral, clearly labelled placeholders until approved photos are supplied.

Never pass stock or generated faces off as the artist's work. Label practice/editorial work honestly. Do not publish a person's face, name, testimonial or private message without permission.

Optimise image dimensions and formats, reserve aspect ratios to reduce layout shift, lazy-load below-the-fold images, and prioritise the true LCP/hero asset.

## 9. Motion and intro

The current app contains a logo reveal/intro and uses Motion/GSAP-related dependencies. Audit the current behaviour before changing it.

- Motion must support the experience, not delay it.
- Respect `prefers-reduced-motion`.
- Do not hide core content or booking actions behind an animation.
- Avoid scroll-jacking, forced waits and heavy parallax.
- Keep transitions purposeful and performant on mobile.
- Any intro should be brief, skippable and non-blocking.
- Consider removing or shortening it if it harms usability or performance; get owner approval for a brand-level change.

## 10. Interaction states

Every interactive element needs appropriate default, hover (where relevant), focus-visible, active, disabled, loading, error and success states. Do not communicate meaning through colour alone.

## 11. Design review checklist

- [ ] Official logo artwork and correct variant used.
- [ ] Brand palette used consistently.
- [ ] Typography is readable and hierarchy is clear.
- [ ] Editorial/Swiss-inspired structure is present without overdecoration.
- [ ] Contrast passes applicable WCAG requirements.
- [ ] Mobile and desktop layouts work.
- [ ] Focus indicators are visible.
- [ ] Reduced motion is respected.
- [ ] Only approved real imagery or neutral placeholders are used.
- [ ] CTA label accurately describes its action.
- [ ] No unsupported business claims or invented package details.
