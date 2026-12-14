# Accessibility Checklist — Malar's Makeover Studio

## 1. Target and scope

Use **WCAG 2.2 Level AA** as the project's working accessibility target. This is an engineering target, not a claim of legal certification or current conformance. Automated checks must be supplemented by manual testing.

## 2. Semantic structure

- [ ] Use semantic header, nav, main, section and footer landmarks.
- [ ] Provide one meaningful primary H1 and a logical heading hierarchy.
- [ ] Use anchors for navigation and buttons for actions.
- [ ] Use native form controls where possible.
- [ ] Give every control an accessible name.
- [ ] Keep DOM order aligned with visual/reading order.
- [ ] Use ARIA only when native HTML semantics are insufficient.
- [ ] Provide a skip link to main content.

## 3. Keyboard access and focus

- [ ] All navigation, buttons, filters, accordions and form controls work by keyboard.
- [ ] Focus order is logical.
- [ ] Focus indicator is visible and sufficiently distinct.
- [ ] Focus is not hidden by sticky headers, overlays or animated transitions.
- [ ] No keyboard traps.
- [ ] Menus/dialogs can be dismissed using expected keyboard controls (including Escape where appropriate).
- [ ] Focus moves into and returns from modal/dialog interfaces appropriately.
- [ ] Custom controls implement expected keyboard patterns.
- [ ] Main content remains reachable if intro animation is skipped or disabled.

## 4. Colour, contrast and reflow

- [ ] Normal text contrast is at least 4.5:1.
- [ ] Large text contrast is at least 3:1.
- [ ] Essential UI boundaries, icons and focus indicators meet applicable non-text contrast requirements.
- [ ] Information is not conveyed by colour alone.
- [ ] Text remains usable at 200% zoom.
- [ ] Content reflows at narrow viewport sizes without unnecessary two-dimensional scrolling.
- [ ] Gold text is checked carefully against ivory/light backgrounds.
- [ ] Disabled and selected states remain understandable.

## 5. Images and media

- [ ] Informative images have concise meaningful alt text.
- [ ] Decorative images use empty alt text or are hidden from assistive technology.
- [ ] Important information is not only embedded in images.
- [ ] All people imagery is genuine, permission-cleared and accurately described.
- [ ] No AI-generated bride/model/client imagery.
- [ ] Video, if introduced, has captions and controls.
- [ ] No autoplay audio.

## 6. Motion and animation

- [ ] Respect `prefers-reduced-motion`.
- [ ] Avoid flashing content.
- [ ] Avoid unnecessary parallax and large motion.
- [ ] Content is available without waiting for reveal animation.
- [ ] Animated controls remain keyboard operable.
- [ ] State changes are not communicated by motion alone.
- [ ] Auto-updating content can be paused/controlled where required.
- [ ] Intro is brief, skippable and non-blocking if retained.

## 7. Forms and consultation flow

- [ ] Every field has a persistent visible label.
- [ ] Required fields are identified in text.
- [ ] Instructions are available before input.
- [ ] Validation errors identify the field and explain correction.
- [ ] Errors are programmatically associated with fields.
- [ ] Error summary/focus management helps users find errors.
- [ ] Success and status messages are announced appropriately.
- [ ] Date/time controls are keyboard accessible.
- [ ] Select controls expose values/options to assistive technology.
- [ ] Form progress and current step are understandable.
- [ ] User input is preserved between steps.
- [ ] Personal data is not unnecessarily exposed in URLs or analytics.
- [ ] External WhatsApp handoff is clearly explained.

## 8. Touch and responsive access

- [ ] Touch targets have adequate size and spacing.
- [ ] No function depends only on hover.
- [ ] Mobile menu is accessible and dismissible.
- [ ] Content works in portrait and landscape.
- [ ] Sticky elements do not block content or focus.
- [ ] No forced orientation.
- [ ] Text and controls remain usable at narrow widths.

## 9. Testing plan

Automated:
- Lighthouse accessibility.
- axe or equivalent scanner.
- Browser console and DOM inspection.

Manual:
- Keyboard-only primary journey.
- Screen-reader smoke test on available desktop and mobile combinations.
- 200% zoom and narrow viewport.
- Reduced-motion setting.
- Form error, success and multi-step navigation.
- Focus visibility, menu and dialog behaviour.

Automated tools cover only a subset of accessibility issues. A passing scan does not prove WCAG conformance.

## 10. Release gate

Do not release a change that creates a critical keyboard barrier, hides essential content from assistive technology, removes visible focus, causes severe contrast failure or makes the main consultation journey unusable. Record other defects with severity, reproduction steps and remediation plan.
