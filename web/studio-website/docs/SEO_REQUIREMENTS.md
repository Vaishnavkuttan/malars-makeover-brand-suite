# SEO Requirements — Malar's Makeover Studio

## 1. Objective

Improve discoverability for relevant bridal makeup and beauty styling searches in Chennai and nearby districts while ensuring that all public business information is accurate. SEO is an ongoing process; never promise rankings, traffic or bookings.

## 2. Verified business information for local SEO

Owner-confirmed details:
- Name: Malar's Makeover Studio.
- Artist/owner: Malarvizhi.
- Phone: +91 6382196722.
- Instagram: https://www.instagram.com/malarsmakeover/
- Location/service-area wording: Chennai, India; Guduvanchery, Chennai; open to travel.

Do not invent a postal address, map pin, postcode, email, opening hours, travel radius or travel fee. “Open to travel” should be described as an enquiry option, with availability and charges confirmed individually. Do not add precise address fields to structured data without an owner-approved address.

## 3. Technical SEO audit

Inspect current `index.html` and deployed output before editing. Earlier inspection noted SEO-related metadata and structured data, but current implementation must be revalidated.

Check:
- Descriptive page title.
- Useful meta description.
- Canonical URL matching production.
- Open Graph title, description and image.
- Social preview metadata where used.
- Favicon/touch icon paths.
- Correct document language.
- Search-readable primary content.
- No accidental `noindex` or blocked assets.
- robots.txt and sitemap.xml where appropriate.
- Valid structured data matching visible content.
- Stable URL/hash behaviour.
- HTTPS and correct production asset paths.

Do not claim metadata is correct until the actual deployed URL and content have been checked.

## 4. Local SEO

Potential topic/keyword themes to research and use naturally where accurate:
- Bridal makeup artist Chennai.
- HD bridal makeup Chennai.
- Bridal hairstyling Chennai.
- Saree draping Chennai.
- Engagement makeup Chennai.
- Reception makeup Chennai.
- Bridesmaid makeup Chennai.
- Bridal makeup Guduvanchery.

These are candidate search themes, not verified search-volume findings. Avoid keyword stuffing and doorway pages. Create location-specific pages only where there is genuinely distinct useful content.

Keep business name, phone, service-area wording and social links consistent. Do not claim an exact street location based only on the locality.

## 5. Structured data

Review the current BeautySalon/LocalBusiness structured data and determine whether the chosen schema type accurately represents the business.

Structured data must:
- Match visible page content.
- Use owner-confirmed details only.
- Avoid invented street address, opening hours, ratings, reviews or prices.
- Avoid review/aggregate rating markup for fabricated or ineligible reviews.
- Be syntactically validated after changes.

Do not add unsupported geo coordinates or a map pin.

## 6. Content and on-page SEO

- Use one clear H1 for the page's primary topic.
- Keep heading levels logical.
- Describe services clearly and uniquely.
- Use meaningful image alt text, not keyword-stuffed alt attributes.
- Use descriptive link labels.
- Publish FAQs based on real customer questions.
- Keep copy specific to Malar's Makeover Studio.
- Ensure claims, qualifications, prices and service inclusions are verified.
- Avoid thin/duplicated content and automatically generated location pages.

## 7. Image and performance SEO

- Use genuine owner-supplied, permission-cleared photography.
- No AI-generated bride/model/client imagery.
- Compress and correctly size images.
- Prefer WebP/AVIF where supported by the existing pipeline.
- Reserve width/height or aspect ratio to reduce CLS.
- Use responsive images where beneficial.
- Lazy-load below-the-fold images.
- Prioritise the actual hero/LCP image.
- Avoid oversized mobile downloads.
- Use descriptive filenames when practical.

## 8. Performance targets

Use these Core Web Vitals as working targets:
- LCP: 2.5 seconds or less.
- INP: 200 milliseconds or less.
- CLS: 0.1 or less.

Measure representative production pages/devices. These are targets, not a statement that the current website meets them. Record test URL, date, device/profile, results and changes. Do not optimise solely for a Lighthouse score at the expense of user experience.

## 9. Tools and monitoring

- Google Search Console: site ownership, indexing, sitemap and search performance.
- Google Lighthouse: local performance, accessibility, SEO and best-practice audits.
- PageSpeed Insights: performance diagnostics and available field data.
- Microsoft Clarity: optional behaviour insights only after privacy, consent, masking, retention and form-data handling are reviewed.
- BrowserStack: optional when cross-browser/device coverage gaps exist.

Do not enable session replay on private consultation data. Do not send names, phone numbers, dates, venue details or message content to analytics.

## 10. GitHub Pages checks

The Vite config was observed using `base: './'`; preserve unless a deployment change is approved.

Verify:
- Canonical points to the real live URL.
- Relative assets load from the published path.
- Sitemap/robots paths resolve.
- Social preview image is publicly accessible.
- No development URLs are indexed.
- Direct refresh and hash navigation work.
- HTTPS works.
- The deployed build matches the current source.

## 11. SEO release checklist

- [ ] Title and description are accurate.
- [ ] Canonical matches production.
- [ ] Social preview tags and image work.
- [ ] Heading hierarchy is logical.
- [ ] Images have appropriate alt text.
- [ ] Structured data matches visible facts.
- [ ] Business details match owner confirmation.
- [ ] No invented address, hours, rating or review data.
- [ ] Sitemap/robots are correct where applicable.
- [ ] Search Console is configured by the owner.
- [ ] Lighthouse/PSI results are recorded.
- [ ] Core Web Vitals are measured rather than assumed.
