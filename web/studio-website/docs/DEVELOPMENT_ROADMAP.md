# Development Roadmap, Tool Evaluation and Antigravity Workflow

## 1. Delivery principles

- Audit before changing code.
- Preserve the existing React + TypeScript + Vite application.
- Prioritise booking correctness, trust, mobile usability, accessibility and performance.
- Work in small reviewable stages.
- Obtain owner approval for commercial policy, public claims, architecture changes and deployment.
- Keep docs aligned with approved decisions.
- Do not generate AI bride/model/client imagery.

## 2. Recommended SDLC

### Phase 1 — Discovery and requirements
- Confirm goals, audience, services, service area and conversion goals.
- Verify current written rate card and booking terms.
- Inventory components, assets, integrations and deployment.
- Record open questions.
- Produce an evidence-based audit.

**Gate:** Owner approves scope and open decisions.

### Phase 2 — Information architecture and UX
- Validate section/page structure.
- Map bride, family/bridesmaid and occasion enquiry journeys.
- Review navigation, content order, CTAs and consultation flow.
- Define responsive and accessibility acceptance criteria.

**Gate:** Owner approves journeys and content priorities.

### Phase 3 — Visual design
- Apply official logo and palette.
- Define typography, spacing, grid and component patterns.
- Use approved real photos or neutral placeholders.
- Review desktop and mobile.
- Decide intro/motion behaviour.

**Gate:** Owner approves visual direction.

### Phase 4 — Development
- Implement only approved changes in existing components.
- Keep business rules centralised.
- Preserve working booking behaviour.
- Add focused tests for calculation/validation logic where useful.
- Avoid unnecessary dependencies and backend complexity.

**Gate:** Build/type checks and feature tests pass.

### Phase 5 — QA and UAT
- Run functional, accessibility and responsive checks.
- Test actual contact and WhatsApp actions.
- Verify prices and policies against owner-approved records.
- Test production build at actual deployment path.
- Resolve P0/P1 issues.

**Gate:** Owner accepts release candidate.

### Phase 6 — Deployment and monitoring
- Confirm branch, commit and deployment target.
- Build from source; do not edit `dist/` manually.
- Deploy only with explicit approval.
- Verify live URL, forms, links, metadata and assets.
- Monitor Search Console and performance.
- Keep rollback path.

## 3. Evaluation of "Twelve tools behind a real site"

Source: AI with Vimal guide (saved 12 December 2026). Its method: list what users do, turn each action into a feature, and give each feature one tool. This site has no login, database or online payment.

| Tool | Job in the guide | Verdict for this project |
|---|---|---|
| Claude Code | Writes code | Not required; Antigravity fills this role |
| GitHub | Version history and checks | Must have (already used). Useful addition: a build check on each change |
| Netlify | Hosting | Optional; see hosting note |
| GoDaddy | Domain | Optional; a custom domain from any registrar |
| Supabase | Login and database | Not required |
| Resend | Automated email | Not required |
| Zoho Mail | Business inbox | Optional, if a business email is wanted |
| Cloudflare Turnstile | Bot check | Not required; no server-side form |
| Cloudflare R2 | Database backups | Not required |
| PostHog | Analytics | Optional later, after privacy review; do not overlap with Clarity |
| Stripe | Card payments | Not required; compare India-friendly providers if payments are added |
| Smallest AI | Speech to text | Not required |

**Hosting note:** GitHub Pages limits say it is not for running an online business or e-commerce site, or sites primarily facilitating commercial transactions. Owner to decide whether an enquiry site is acceptable there or should move (for example to Netlify) after checking that host's terms. Source: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits

### Other tools used in quality checks

Lighthouse, PageSpeed Insights and Google Search Console are must-have. Figma is must-have when shared design review is needed. BrowserStack and Microsoft Clarity are useful only when a real need exists (Clarity needs privacy review first).

### Open-source alternatives and Antigravity plugins

None are needed for launch. Cal.com (booking calendar) and Chatwoot (shared inbox) may be revisited if enquiry volume grows. Do not use AI image generators for people. Do not install autonomous-loop plugins during audit-first work.

## 4. Recommended working tool stack

| Workstream | Starting choice |
|---|---|
| Design | Figma + official brand assets |
| Frontend | Existing React + TypeScript + Vite |
| Code checks | Existing TypeScript/Vite build; focused tests where valuable |
| Performance | Lighthouse + PageSpeed Insights |
| Accessibility | Lighthouse + manual keyboard/screen-reader checks + automated scanner |
| Browser coverage | Local browser/device testing; BrowserStack if needed |
| SEO | Google Search Console |
| Behaviour insights | Clarity only after privacy/consent approval |
| Source control | Existing GitHub repository, branches and reviewable commits |
| Hosting | Existing GitHub Pages workflow, after verification |

## 5. Tool selection test

Before adding any tool, answer:
1. What concrete problem does it solve?
2. Is the capability already available?
3. Does it duplicate another tool?
4. What data does it collect or expose?
5. What cost and maintenance burden does it add?
6. Can the project proceed without it?
7. Who will maintain it?

Prefer a small, well-understood toolchain.

## 6. Prioritisation

- **P0:** Broken primary enquiry flow, incorrect booking calculations, privacy/security exposure, data loss or severe accessibility barrier.
- **P1:** Mobile navigation/form defects, unapproved commercial content, broken contact action, serious performance/SEO defect.
- **P2:** Content clarity, visual consistency, responsive polish and measurement improvements.
- **P3:** Decorative enhancements, minor animation polish and optional integrations.

Final priorities must follow audit evidence.

## 7. Git and release workflow

- Keep `main` stable.
- Use a feature branch for each coherent approved change.
- Review diffs before merge.
- Never commit secrets, credentials or private customer data.
- Do not force-push or rewrite shared history without explicit approval.
- Run build/type checks before merge.
- Do not edit `dist/` manually.
- Verify GitHub Pages path and relative assets after deployment changes.
- Deploy only with owner approval.

## 8. Antigravity instructions for every new conversation

1. Read `web/studio-website/README.md`.
2. Read all nine files in `web/studio-website/docs/`.
3. Inspect Git status, current branch and uncommitted changes.
4. Inspect project-specific skills/rules (such as `.agents/skills/`, if present).
5. Inspect current source before making assumptions.
6. Start with an audit-only review unless a specific implementation task has already been approved.

For each implementation:
- State scope and expected user benefit.
- Identify files to change.
- Preserve unrelated working functionality.
- Avoid unnecessary dependencies.
- Do not invent business facts.
- Ask only for genuinely necessary owner decisions.
- Run and report actual checks.
- Update documentation after approved decisions.

## 9. Definition of done

A stage is done only when:
- Approved requirements are met.
- Unrelated functionality has not regressed.
- Build/type checks have actually run and results are recorded.
- Relevant user journeys are tested.
- Mobile and accessibility checks are completed for the stage.
- Public content, prices and policies are verified.
- Docs/decision records are updated.
- Owner accepts the result.

## 10. Outstanding owner inputs

- Decision on the GitHub Pages hosting note in section 3.
- Current approved rate card and package inclusions.
- Final booking advance, cancellation, rescheduling and refund policy.
- Test of the final WhatsApp link (number confirmed as on WhatsApp).
- Approved travel coverage/charges.
- Whether a full public postal address or email should be displayed.
- Permission-cleared portfolio photos and testimonials.
- Final intro animation decision.
- Approval for analytics, session replay and any consent implementation.
- Approval for any architecture or deployment change.
