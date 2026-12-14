# UX Requirements — Malar's Makeover Studio

## 1. Experience goal

Help brides and occasion customers move from discovery to a confident enquiry with minimal friction. The experience should feel refined, reassuring and personal while remaining easy to use on a mobile phone.

Primary conversion: a qualified enquiry/consultation. A form submission or WhatsApp launch is not the same as a confirmed booking.

## 2. First impression and hero

Within the first viewport, visitors should understand:
- Malar's Makeover Studio and the bridal/beauty service category.
- Malarvizhi as the artist/owner where appropriate.
- Chennai/Guduvanchery and open-to-travel context, accurately worded.
- The main value proposition and tagline.
- The next useful action.

Avoid vague hero copy that hides what the studio does. Keep one primary CTA and a clear secondary path to portfolio or services.

## 3. Navigation

- Use concise, descriptive labels.
- Keep consultation/contact easy to find.
- Desktop and mobile navigation should reach the same core destinations.
- All controls must work with keyboard and touch.
- Escape should close dismissible menus/overlays where appropriate.
- Mobile navigation should close after choosing a destination.
- Focus must remain visible and not be covered by sticky UI.
- Current section state must not rely on colour alone.

## 4. Portfolio and trust

- Use owner-supplied genuine images only, with permission.
- Do not use AI-generated bride/model/client images.
- Label bridal, engagement, reception, hairstyle or draping examples accurately.
- Clearly distinguish practice/editorial work from client work.
- Never fabricate testimonials, names, star ratings or review counts.
- Obtain consent for images, names, testimonials and private messages.
- Use meaningful captions and alt text.

## 5. Services and packages

Each service/package should make clear, when applicable:
- Name and intended audience.
- What is included.
- What is excluded or charged separately.
- Duration, if verified.
- Price type: fixed, starting price, estimate or custom quote.
- Travel/location considerations.
- How to ask about availability.

The current application contains service/package and pricing data. Do not assume it is the approved current rate card. Confirm prices, inclusions, add-ons and service availability with the owner before publication.

## 6. Consultation and booking form

The existing site has a multi-step consultation flow and booking summary intended for WhatsApp handoff. Preserve working business logic unless a verified defect requires a change.

Collect only what is useful to respond:
- Name.
- Contact method.
- Event/wedding date.
- Venue or location.
- Event(s)/occasion(s).
- Requested service(s).
- Preferred timing/ready-by time where relevant.
- Optional notes.

If the flow asks for additional details such as bridesmaid count, number/type of drapes or multiple event dates, make the purpose clear.

Form requirements:
- Persistent visible labels; do not rely on placeholders alone.
- Mark required fields and explain why.
- Validate format and ranges with specific messages.
- Preserve data between steps.
- Avoid duplicate submissions.
- Make progress and current step clear.
- Provide a reviewable summary before external handoff.
- Give a way to edit or restart.
- Do not say the message was sent until the user completes the external action.
- Do not say a date is booked until the studio confirms availability and terms.

### 6.1 "Book a Consultation" rules (requested change)

- Service paths: **Bride**, optional **Bridesmaid**, and **Custom Makeover**.
- Bridesmaid selection is limited to a maximum of 3 people.
- The customer must give an explicit acknowledgement before confirming. It must not be pre-ticked.
- Bridesmaid can be booked without Bride.
- Cancellation is allowed up to and including 7 days before the event, and not after. Show this before the acknowledgement.

Acceptance criteria:
- A fourth bridesmaid cannot be added, and the limit is explained in text.
- Confirm stays unavailable, or shows a clear error, until the acknowledgement is given.
- The enquiry summary reflects the selected services and bridesmaid count.

Open points (owner to decide): the exact acknowledgement wording; how rescheduling and any advance are handled. Cancellation wording still needs legal review before release.

## 7. WhatsApp and contact handoff

The owner supplied +91 6382196722 as the contact number. The owner confirmed it is on WhatsApp (14 December 2026). Test the final deep link.

- Encode message text correctly.
- Include only enquiry details needed by the studio.
- Avoid unnecessary personal/sensitive data in URL parameters.
- Do not send private booking data to analytics/session replay.
- Provide phone and Instagram alternatives.
- The WhatsApp CTA must open WhatsApp, not merely scroll to a form.
- A form/consultation CTA may scroll to the form; label it honestly.

Instagram: https://www.instagram.com/malarsmakeover/

## 8. Commercial transparency

Owner-confirmed commercial policies (14 December 2026):
- **30% booking advance**: Approved to display and calculate in the consultation UI, summary, PNG export, and WhatsApp note (balance 70% on event day).
- **Current INR rates**: Current rates in `src/config/bookingConfig.ts` and `src/data/studioData.ts` are owner-approved.
- **Cancellation policy**: Cancellations are allowed up to and including 7 days before the earliest event date (IST), and not after (6 days or fewer is locked). Legal wording review remains recommended before final release.

Before a customer commits, make clear:
- Services and inclusions.
- Price and conditional charges.
- Travel/accommodation costs where applicable.
- Date, location and timing assumptions.
- Advance/balance terms.
- Cancellation, rescheduling and refund terms.
- What constitutes a confirmed booking.
- How to contact the studio with changes.

“Open to travel” must not be represented as free travel or unlimited coverage. Confirm availability and charges per destination.

## 9. Feedback and error handling

- Provide clear inline validation.
- Preserve input after recoverable errors.
- Use distinct success, error and loading states.
- Announce important updates to assistive technology.
- Do not rely only on transient toast messages for critical information.
- Explain what the user should do next.

## 10. Mobile-first usability

- No horizontal overflow.
- Comfortable touch targets and spacing.
- No tiny dense package cards.
- Sticky controls do not obscure form fields or focus.
- Avoid unnecessary typing and repeated data entry.
- Keep multi-step form controls usable on narrow screens.
- Phone and Instagram links work as expected.
- Images load efficiently without layout shift.

## 11. Motion and cognitive load

Respect reduced motion. Avoid blocking intro screens, forced waits, scroll-jacking, autoplay sound or unnecessary parallax. Keep the primary task predictable and easy to locate.

## 12. UX acceptance scenarios

A first-time visitor can:
1. Identify the studio, artist and service category.
2. Understand the Chennai/Guduvanchery/open-to-travel context.
3. Find genuine relevant work.
4. Compare the approved service/package choices.
5. Find practical booking answers.
6. Complete consultation steps on a phone.
7. Review the enquiry summary.
8. Open the correct contact channel.
9. Understand that the date is not confirmed until the studio confirms it.
