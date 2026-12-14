# QA Checklist, Master Prompts and Legal/Privacy Compliance

## 1. QA method and evidence standard

Audit the actual current branch and running build. For each requirement record:
- Status: **PASS / PARTIAL / FAIL / NOT VERIFIED / NOT APPLICABLE**.
- Priority: **P0 / P1 / P2 / P3**.
- Exact file path, component/function or page.
- Reproduction steps or evidence.
- User/business impact.
- Recommended correction.
- Retest procedure and result.

Priority:
- **P0 Critical:** security/privacy exposure, data loss, broken primary enquiry journey, severe accessibility barrier or release-blocking issue.
- **P1 High:** major functional, trust, mobile, accessibility, SEO or conversion issue.
- **P2 Medium:** meaningful usability, content, performance or maintainability improvement.
- **P3 Low:** polish, minor consistency or optional enhancement.

Never report a test as passed unless it was actually run. Mark unavailable devices, tools or data NOT VERIFIED.

## 2. Master Prompt A — Dual-reference website evaluation

Use this when evaluating the current website against the intended website flow/blueprint and the supplied external design/audit references.

~~~text
ROLE
Act as a Senior UI/UX Designer, Brand Experience Strategist, Frontend Architect and Conversion-focused Website Reviewer.

PROJECT
Malar's Makeover Studio, led by Malarvizhi.
Existing React + TypeScript + Vite website in web/studio-website.
Primary audience: brides-to-be in Chennai and nearby districts.
Tagline: “Refine your natural beauty.”

REFERENCE INPUTS
A. Current live website and actual source code in the GitHub repository.
B. Owner-supplied website flow/experience map/blueprint and approved brand assets.
C. Vibe-check/audit reference: https://viralmaxxed.com/kungumavishnu7/check
D. Graphic-style reference: https://viralmaxxed.com/kungumavishnu7/art
E. Official brand guide and logo asset pack in the repository.
F. The nine project documentation files in docs/.

TASK
Evaluate the existing implementation against the approved project vision and reference inputs. Do not copy a reference website wholesale. Extract only patterns that fit the brand, audience, content and existing architecture.

REVIEW
1. Brand consistency and logo usage.
2. Visual hierarchy, typography, spacing, colour and composition.
3. Information architecture and navigation.
4. Hero clarity and first-screen conversion.
5. Service and package comprehension.
6. Portfolio authenticity, permissions and presentation.
7. Artist/about trust content.
8. FAQ and contact clarity.
9. Consultation/booking flow and WhatsApp actions.
10. Mobile responsiveness and touch usability.
11. Accessibility and reduced motion.
12. SEO and local SEO.
13. Performance and image optimisation.
14. Privacy, consent, legal notices and truthful claims.
15. Code quality, reusable components and deployment safety.

DUAL-REFERENCE METHOD
- State what the current site already does well.
- State what the owner-supplied blueprint proposes.
- State what the external references suggest.
- Separate mandatory requirements from optional inspiration.
- Resolve conflicts in favour of explicit owner decisions and official brand assets.
- Do not treat mockup prices, testimonials, contact details or placeholder claims as approved facts.
- Do not generate AI images of brides, models or makeup clients.
- Use approved real assets or neutral placeholders.

OUTPUT
A. Executive summary.
B. Current-versus-target comparison.
C. Findings with PASS/PARTIAL/FAIL/NOT VERIFIED/NOT APPLICABLE.
D. P0–P3 priorities.
E. Evidence with exact paths/components and reproducible observations.
F. Recommended design and UX improvements.
G. Technical risks and dependencies.
H. Phased implementation plan.
I. Questions requiring owner approval.

RESTRICTIONS
Audit only. Do not edit, delete, refactor, install dependencies, change configuration or deploy. Do not invent facts or claim tests were run when they were not. Wait for owner approval before implementation.
~~~

## 3. Master Prompt B — Full website audit

~~~text
ROLE
You are the Senior UI/UX Designer + Frontend Architect + React/TypeScript Developer + QA Lead for Malar's Makeover Studio.

CONTEXT
Existing React + TypeScript + Vite application at web/studio-website. Preserve working architecture and functionality. Read README.md and all nine docs before beginning. Inspect the current repository, project rules and skills instead of relying on old screenshots or assumptions.

AUDIT OBJECTIVE
Determine whether the current implementation is professional, elegant, trustworthy, responsive, accessible, performant and conversion-focused.

AUDIT DOMAINS
1. Project structure, maintainability and dependency hygiene.
2. Brand identity and official logo usage.
3. Visual design, layout, typography and hierarchy.
4. Navigation, page flow and responsive behaviour.
5. Service, portfolio, package and FAQ content.
6. Consultation form, validation, state, summary and WhatsApp handoff.
7. Booking calculation correctness.
8. Mobile and cross-browser behaviour.
9. Accessibility (WCAG 2.2 AA as project target).
10. Technical SEO and local SEO.
11. Performance and Core Web Vitals.
12. Privacy, security, data minimisation and third-party scripts.
13. Legal/commercial transparency.
14. GitHub Pages build and deployment configuration.
15. Error handling, loading states and resilience.

EVIDENCE RULES
- Inspect actual source and configuration.
- Cite exact paths and component/function names.
- Separate observed facts from assumptions.
- A value in code is not proof of owner approval.
- Do not invent business details or claims.
- Do not claim Lighthouse, axe, browser or device tests passed unless executed.
- Mark inaccessible or untested items NOT VERIFIED.

STATUS
PASS / PARTIAL / FAIL / NOT VERIFIED / NOT APPLICABLE.

PRIORITY
P0 critical, P1 high, P2 medium, P3 low.

DELIVERABLE
1. Executive summary.
2. Audit matrix.
3. Critical/high findings.
4. Functional test cases and actual results.
5. Accessibility, SEO and performance findings.
6. Privacy/legal/commercial findings.
7. Files/components affected.
8. Roadmap with dependencies and acceptance criteria.
9. Owner decisions required.

STRICT MODE
This first pass is AUDIT ONLY. Do not edit, delete, refactor, install packages, change deployment or deploy. Present the report and wait for approval.
~~~

## 4. Master Prompt C — Approved implementation

~~~text
The owner has reviewed and approved the specific audit findings listed for this implementation stage. Implement only those approved items.

BEFORE WORK
1. Restate the approved finding and acceptance criteria.
2. List files/components expected to change.
3. Identify dependencies, risks and rollback approach.
4. Preserve unrelated working behaviour.

IMPLEMENTATION
- Make small, focused changes.
- Keep React + TypeScript + Vite unless an approved architecture decision changes it.
- Reuse existing components and centralised configuration.
- Do not add unnecessary dependencies.
- Do not generate AI bride/model/client imagery.
- Do not invent prices, service terms, testimonials, credentials or availability.
- Respect accessibility, performance, privacy and SEO requirements.

AFTER WORK
- Run relevant build/type checks and tests.
- Test affected flows on desktop and mobile where possible.
- Record exact commands and actual results.
- Report changed files, unresolved defects and risks.
- Update relevant documentation and decision log.
- Do not deploy without explicit owner approval.
~~~

## 5. Additional audit module — Website legal, privacy and compliance

This is a practical issue-spotting checklist, not legal advice or a certification. Have applicable Indian laws, rules, platform terms and other relevant jurisdictions reviewed by a qualified professional.

### A. Business identity and transparency
- [ ] Correct business name: Malar's Makeover Studio.
- [ ] Artist/owner name: Malarvizhi, where relevant.
- [ ] Owner-confirmed phone and Instagram links.
- [ ] Accurate location/service-area wording.
- [ ] Clear way to contact the studio.
- [ ] No false qualifications, experience, product, award or result claims.
- [ ] No false scarcity or unverified availability.

### B. Privacy notice
- [ ] Explain personal data collected (for example name, phone, event date, venue, service preferences and message).
- [ ] Explain purpose for each category.
- [ ] Identify recipients/processors where relevant (for example WhatsApp or chosen providers).
- [ ] Explain retention/deletion approach.
- [ ] Provide a privacy contact route.
- [ ] Explain analytics, session replay, embedded media and third-party scripts.
- [ ] Do not collect unnecessary sensitive data.
- [ ] Do not send booking form content to analytics or session replay.
- [ ] Review applicable Indian data-protection requirements and any other relevant jurisdiction.

### C. Cookies and consent
- [ ] Inventory cookies, local storage and third-party tracking actually used.
- [ ] Do not show a misleading consent banner if no consent-based technology exists.
- [ ] If consent is required, explain categories in plain language.
- [ ] Provide meaningful accept/reject/preferences as legally appropriate.
- [ ] Do not fire non-essential tracking before required consent.
- [ ] Make settings easy to revisit.

### D. Terms and booking policy
- [ ] Explain enquiry versus confirmed booking.
- [ ] Define when booking becomes confirmed.
- [ ] State advance and balance terms only after owner approval.
- [ ] State cancellation, rescheduling and refund rules only after owner approval and legal review.
- [ ] Explain availability checks.
- [ ] Explain travel, accommodation, extra services, drapes and conditional charges.
- [ ] Explain customer responsibilities and deadlines.
- [ ] Keep website, WhatsApp quotation and written confirmation consistent.

### E. Pricing and package clarity
- [ ] Every price is current and owner-approved.
- [ ] “Starting from” is accurate.
- [ ] Taxes, travel and add-ons are explained where applicable.
- [ ] Inclusions and exclusions are clear.
- [ ] Estimates are not presented as final quotes when conditions remain.
- [ ] Older mockup prices are not copied into the live website.

### F. Testimonials, portfolio and intellectual property
- [ ] Consent exists for client photos, names and testimonials.
- [ ] Testimonials are genuine and contextual.
- [ ] No fabricated rating/review markup.
- [ ] Portfolio image rights are confirmed.
- [ ] Practice/editorial work is labelled accurately.
- [ ] Fonts, icons, stock assets and media are licensed appropriately.
- [ ] Copyright and platform terms are respected.

### G. Accessibility and user rights
- [ ] Accessibility checklist is completed.
- [ ] Forms work with keyboard and screen reader.
- [ ] Privacy and terms are readable on mobile.
- [ ] Contact route exists for privacy/correction questions.
- [ ] No deceptive consent or manipulative urgency.

### H. Security and third parties
- [ ] HTTPS enabled.
- [ ] No secrets/API keys committed.
- [ ] External links are intentional and safe.
- [ ] Third-party scripts are inventoried.
- [ ] Form data is not unnecessarily exposed in logs, analytics or public URLs.
- [ ] Dependencies are maintained; removals/updates follow change control.

## 6. QA test matrix

| Area | Test | Expected outcome |
|---|---|---|
| Build | Run project build script | Build/type checks complete without errors |
| Navigation | Use each desktop/mobile nav item | Correct section; menu behaves correctly |
| Intro | Load direct URL/hash and skip/enter | Content remains reachable without forced wait |
| Service selection | Choose each preset | Correct consultation state |
| Booking state | Change event/date/time/options | Summary updates accurately |
| Price logic | Test bundles, split dates, extras and custom options | Results match owner-approved rules |
| Bridesmaid limit | Select 3, then try a 4th | 3 accepted with or without Bride; 4th blocked with a clear message |
| Acknowledgement | Confirm without acknowledging | Confirmation blocked; reason shown |
| Cancellation notice | Check event dates 6, 7 and 8 days away | 6 days: cancellation not allowed; 7 and 8 days: allowed |
| Validation | Submit missing/invalid fields | Clear errors; data preserved |
| WhatsApp | Activate contact and consultation actions | Correct verified destination and encoded message |
| Privacy | Inspect network and third-party scripts | No unnecessary personal data transmitted |
| Keyboard | Complete main journey without mouse | All actions available; focus visible |
| Responsive | Test phone, tablet and desktop | No overflow or obscured controls |
| Reduced motion | Enable OS reduced motion | Motion reduced; content usable |
| SEO | Inspect metadata/canonical/structured data | Accurate and consistent |
| Performance | Run Lighthouse/PSI | Results recorded; regressions reviewed |
| Deployment | Test actual GitHub Pages URL | Assets, refresh, links and metadata work |

## 7. Reference links

- Vibe-check/audit reference: https://viralmaxxed.com/kungumavishnu7/check
- Graphic design style reference: https://viralmaxxed.com/kungumavishnu7/art

Revisit these pages before quoting their exact current wording. Treat them as inspiration/checklist references, not legal authority or permission to copy.
