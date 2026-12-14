# Project Brief — Malar's Makeover Studio

## 1. Project overview

Malar's Makeover Studio is a bridal beauty and occasion-styling brand serving brides and customers in Chennai and nearby districts. The website should present the studio clearly, showcase genuine work, explain services and packages, answer common questions, and make it easy to send a qualified enquiry or consultation request.

**Brand tagline:** “Refine your natural beauty.”

**Primary audience:** Brides-to-be in Chennai and nearby districts. Secondary audiences include bridesmaids, family members and customers seeking occasion makeup, hairstyling or saree draping where those services are offered.

**Primary website outcome:** Turn relevant visits into clear, qualified enquiries and confirmed bookings through a trustworthy, elegant and low-friction experience.

## 2. Repository and application context

- GitHub repository: https://github.com/Vaishnavkuttan/malars-makeover-brand-suite
- Antigravity workspace: `web/studio-website/`
- Website source: `web/studio-website/src/`
- Public assets: `web/studio-website/public/`
- Build output: `web/studio-website/dist/`
- Live website previously identified: https://vaishnavkuttan.github.io/malars-makeover-brand-suite/
- Stack verified in repository: React 18, TypeScript 5.7, Vite 6.
- Existing app is section-based and composed from reusable components; it is not a blank starter.

Do not assume the current source has been fully audited merely because these documents describe it. Inspect the branch and current files before implementation.

## 3. Current implementation inventory

The current `src/App.tsx` composes the following major experience areas:

- Intro/logo reveal.
- Site header and in-page navigation.
- Hero.
- Services.
- Artist/about section.
- Lookbook.
- Packages.
- FAQ.
- Consultation/booking.
- Footer.
- Toast/feedback UI.

The current data/configuration files include:

- `src/data/studioData.ts`: navigation, service content, lookbook content, packages, FAQs and contact/social constants.
- `src/config/bookingConfig.ts`: service identifiers, booking assumptions, event types, time slots, draping categories and price configuration.
- `src/utils/bookingLogic.ts`: booking state and summary logic (verify current file before editing).

The current booking configuration contains bride, bridesmaid and custom-makeover flows. It includes bridal Muhurtham, two-look wedding combo, reception/Sangeet, bridal trial, engagement, party makeup/hairstyling, bridesmaid options, saree draping and custom occasions. This is an implementation inventory, not an instruction to expand the public marketing claims beyond owner-approved services.

## 4. Business and brand facts

Confirmed project identity:

- Name: Malar's Makeover Studio (some existing assets/content use “Malar's MakeOver”; preserve official brand lockup and use a consistent approved spelling in website copy).
- Tagline: “Refine your natural beauty.”
- Location context: Chennai and nearby districts. The current source contains a more specific Guduvanchery location and contact/social details; verify with the owner before changing or publishing those details.
- Main category: bridal makeup and beauty styling.
- Current content includes HD bridal makeup, hairstyling, saree draping, engagement/reception/party styling and bridesmaid/family looks. Confirm the current service catalogue with the owner before changing the public offering.

## 5. Goals

### Business goals
1. Build a recognisable, credible bridal beauty brand.
2. Make the artist's real work easy to discover.
3. Help visitors understand service options and package differences.
4. Convert interest into useful enquiries containing date, venue/location, event(s), selected services and timing.
5. Set clear expectations before a booking is confirmed.
6. Make it easy to update portfolio items, FAQs, services and approved rates.

### Visitor goals
1. Quickly understand what the studio offers and where it serves.
2. See genuine examples relevant to their event and style.
3. Understand what is included, what costs extra and what must be confirmed.
4. Ask questions without hunting for contact details.
5. Submit or share a consultation request comfortably on mobile.

### Product goals
- Premium but readable visual design.
- Mobile-first responsive behaviour.
- Fast loading and stable layout.
- Accessible navigation, forms and controls.
- Search-friendly, accurate business information.
- Maintainable React/TypeScript architecture.

## 6. Scope

### Core scope
- Home/hero and clear value proposition.
- Services and package information.
- Artist/about content.
- Portfolio/lookbook using genuine, approved photography.
- FAQs.
- Consultation/enquiry journey.
- WhatsApp and other verified contact routes.
- Responsive navigation and footer.
- Technical SEO, accessibility, performance and quality assurance.

### Possible extensions (owner approval required)
- Separate testimonials page.
- Separate route for each service/package.
- Online payments or calendar integration.
- Customer accounts, CRM, automated reminders or backend booking management.
- Blog/editorial content.
- Additional social integrations or analytics.

Do not add complexity merely because a reference mockup shows it.

## 7. Non-negotiable content and asset rules

- No AI-generated bride, model or makeup-client imagery.
- Use real artist/client/model photographs only when the owner supplies them and confirms the right to use them.
- Do not use a portfolio image to imply a paid client result if it is practice, editorial or inspiration work. Label accurately.
- Obtain permission before publishing a person's face, testimonial, name or private message.
- Do not invent or exaggerate qualifications, years of experience, products used, hygiene certifications, client counts, awards or guarantees.
- Do not publish placeholder testimonials as real reviews.
- Do not treat mockup package prices as approved rates.
- Current values in `bookingConfig.ts` and `studioData.ts` are existing code data; owner approval and consistency with the current written rate card must be confirmed before treating them as final commercial policy.

## 8. Success measures

Track measurable outcomes only when analytics/measurement is properly configured and privacy requirements are met:

- Qualified enquiries.
- Enquiry completion rate.
- WhatsApp click-throughs.
- Consultation form completion and abandonment.
- Portfolio engagement.
- Mobile usability and task completion.
- Core Web Vitals and Lighthouse results.
- Search impressions, clicks and relevant local queries.
- Accessibility defects and resolved QA findings.

Do not promise a particular number of bookings, rankings or revenue from a design or SEO change.

## 9. Owner decisions log (14 December 2026)

Confirmed by owner on 14 December 2026:
- **30% booking advance**: Approved to keep in UI and calculations.
- **Current INR rates & packages**: Current rates in `src/config/bookingConfig.ts` and `src/data/studioData.ts` approved.
- **Credentials & artist name**: `"Malarvizhi M."` and `"Plush Academy, Chennai (ISO 9001:2015 certified academy)"` approved for public display.
- **Intro animation**: Keep intro animation, with direct section hash links preserved.
- **Cancellation policy**: Allowed up to and including 7 days before the event (`daysUntil < 7` locked).

Still open / optional for future review:
- Final approved business name casing and wording.
- Exact travel charges per destination (currently confirmed per enquiry).
- Whether separate page routes are needed or a single-page section structure remains preferred.
- Whether analytics/cookie consent is required if optional tracking is added later.

## 10. Owner-confirmed business identity and contact details

The owner supplied these details on 14 December 2026. Treat them as the current source of truth unless the owner updates them:

| Field | Confirmed detail |
|---|---|
| Business name | **Malar's Makeover Studio** |
| Artist/owner | **Malarvizhi** |
| Phone | **+91 6382196722** |
| Instagram | https://www.instagram.com/malarsmakeover/ |
| Location wording | **Chennai, India; Guduvanchery, Chennai** |
| Travel | **Open to travel**; destination availability and charges must be confirmed per enquiry |

The phone number was supplied as a contact number. The owner confirmed it is on WhatsApp; test the deep link before release. Do not invent a full street address, postal code, email, opening hours, travel radius or travel fee. Do not publish a precise map pin without an owner-approved address or coordinates.

If existing source constants differ from these owner-confirmed details, report the discrepancy and obtain approval before changing the website's public contact data.
