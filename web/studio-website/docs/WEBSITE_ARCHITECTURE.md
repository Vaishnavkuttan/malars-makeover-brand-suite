# Website Architecture — Malar's Makeover Studio

## 1. Project and technical context

The existing website lives in `web/studio-website/` within the GitHub repository:

https://github.com/Vaishnavkuttan/malars-makeover-brand-suite

The current application has been inspected as a React 18 + TypeScript + Vite 6 project. It is a section-based single-page experience with reusable components and in-page navigation. Preserve this architecture unless an audit demonstrates a clear need for change and the owner approves it.

Key paths:
- `src/main.tsx`: application entry.
- `src/App.tsx`: composition of the page experience.
- `src/data/studioData.ts`: navigation, service, lookbook, package, FAQ and contact/social content.
- `src/config/bookingConfig.ts`: service identifiers, booking options and pricing assumptions.
- `src/utils/bookingLogic.ts`: booking state/summary logic; inspect current implementation before editing.
- `public/`: public assets.
- `dist/`: generated build output; never edit directly.
- `vite.config.ts`: currently uses `base: './'`; verify deployment assumptions before changing.

Current app is not a blank starter. Do not rebuild from scratch or introduce a new framework/router/backend without a documented requirement.

## 2. Current page/component inventory

The inspected `src/App.tsx` includes:
- Logo reveal/intro.
- Header and navigation.
- Hero.
- Services.
- Artist/about.
- Lookbook.
- Packages.
- FAQ.
- Consultation/booking.
- Footer.
- Toast/feedback UI.

The current navigation is primarily in-page rather than a multi-route website. A reference blueprint may describe pages as conceptual content destinations; it does not automatically require separate routes.

## 3. Recommended information architecture

| Section/destination | Visitor purpose | Primary next step |
|---|---|---|
| Home/Hero | Understand studio, service category and location context | Explore work / enquire |
| Services | Understand service options and intended audience | Select a service |
| About Artist | Understand Malarvizhi's approach and story | View work / enquire |
| Portfolio/Lookbook | See genuine work and styles | Ask about a similar look |
| Packages | Compare approved package options and inclusions | Select / enquire |
| FAQ | Resolve common practical questions | Start consultation |
| Consultation/Booking | Submit useful event and service details | Review enquiry summary |
| Contact/Footer | Find verified phone, Instagram and location context | Call / open Instagram / WhatsApp if verified |

Testimonials can be a section or separate route only when there is sufficient genuine, permission-cleared content. Do not create fake reviews to fill a page.

## 4. Main user journeys

### Bride journey
1. Arrive from search, Instagram, referral or direct link.
2. Understand the studio's offering and Chennai/Guduvanchery context.
3. View genuine bridal portfolio work.
4. Explore services and approved packages.
5. Review FAQs on timing, travel, inclusions and booking.
6. Submit date, venue/location, event and service preferences.
7. Review enquiry summary.
8. Contact the studio through a verified channel.
9. Receive availability and final quote confirmation directly from the studio.

### Family/bridesmaid journey
1. Discover whether the required family/bridesmaid service is offered.
2. Understand available options and group requirements.
3. Provide number of people, event/date and location where relevant.
4. Review enquiry summary.
5. Send enquiry for a confirmed quote.

### Occasion/saree draping journey
1. Find the relevant service if currently offered.
2. Provide occasion, date, location and styling needs.
3. Understand any custom quote or travel considerations.
4. Contact the studio.

## 5. Booking and data architecture

Booking configuration is centralised in `src/config/bookingConfig.ts`, with booking logic in `src/utils/bookingLogic.ts` and consultation components in `src/components/`.

The current configuration includes bride, bridesmaid and custom-makeover paths; event types such as bridal Muhurtham, wedding combo, reception/Sangeet, bridal trial, engagement, party makeup/hairstyling, bridesmaid options, saree draping and custom occasions.

Architecture rules:
- Keep service IDs, pricing assumptions and option definitions centralised.
- Avoid duplicating calculation rules in presentation components.
- Ensure package selection maps to the intended consultation state.
- Make calculation inputs and totals reviewable.
- Distinguish an estimate from a confirmed quote.
- Do not confirm calendar availability unless it has been checked.
- Explain conditional charges before confirmation.
- Test all calculation branches after changes.

The existing code reportedly includes a 30% confirmation advance and a seven-day cancellation cutoff. These are code-level configuration values only until the owner confirms the current written policy and legal review is completed. Do not publish them as binding terms without approval.

## 6. Contact and CTA architecture

Owner-confirmed public details:
- Malar's Makeover Studio.
- Artist/owner: Malarvizhi.
- Phone: +91 6382196722.
- Instagram: https://www.instagram.com/malarsmakeover/
- Location wording: Chennai, India; Guduvanchery, Chennai; open to travel.

Verify the phone is WhatsApp-enabled before implementing a WhatsApp deep link. A control labelled “WhatsApp” must open WhatsApp; it must not merely scroll to the consultation section. A “Book consultation” or “Start enquiry” button may scroll to the form. The label must match the action.

Do not invent email, street address, postal code, business hours, exact travel radius or travel fees. If existing code constants conflict with owner-confirmed details, report the discrepancy before changing them.

## 7. Navigation and direct-link behaviour

- Keep stable section IDs.
- Use descriptive navigation labels.
- Mobile menu should close after selection and support keyboard dismissal.
- Sticky headers must not obscure anchor targets or focus.
- Support direct hash links and browser refresh.
- Do not add separate routes unless there is a content/SEO/UX justification.
- Keep primary enquiry action discoverable.

## 8. Deployment

The site has previously been deployed using GitHub Pages. The current Vite config uses `base: './'`. Before modifying base paths, routing or deployment:
- Inspect the GitHub Actions/deployment workflow.
- Confirm the production URL and repository path.
- Test built assets at the actual published path.
- Test direct refresh and hash links.
- Verify canonical and social metadata.
- Build from source; do not edit `dist/` manually.
- Do not deploy without explicit owner approval.

## 9. Architecture decision record

For any significant change, record:
- Problem and user benefit.
- Alternatives considered.
- Components/files affected.
- Deployment and link impact.
- Accessibility, performance and privacy impact.
- Test plan and rollback approach.
- Owner approval and date.
