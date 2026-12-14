# Malar's Makeover Studio — Website Workspace

This folder is the dedicated Antigravity workspace for the existing Malar's Makeover Studio website. It is an existing React + TypeScript + Vite application, not a blank project.

## Start here

1. Read [AGENTS.md](AGENTS.md) and this file.
2. Read all nine documents in [docs/](docs/).
3. Inspect the current source code before proposing implementation changes.
4. Treat the repository's official brand assets and logo guide as authoritative for brand identity.
5. Run an evidence-based audit before editing code.

## Documentation index

| Document | Purpose |
|---|---|
| [PROJECT_BRIEF.md](docs/PROJECT_BRIEF.md) | Business context, goals, scope, constraints and known decisions |
| [BRAND_GUIDELINES.md](docs/BRAND_GUIDELINES.md) | Brand identity, voice, logo and imagery rules |
| [DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | Visual tokens, typography, layout, components and interaction principles |
| [WEBSITE_ARCHITECTURE.md](docs/WEBSITE_ARCHITECTURE.md) | Current implementation, proposed information architecture and user journeys |
| [UX_REQUIREMENTS.md](docs/UX_REQUIREMENTS.md) | Conversion, booking, responsive and interaction requirements |
| [SEO_REQUIREMENTS.md](docs/SEO_REQUIREMENTS.md) | Technical SEO, local SEO, metadata, structured data and performance |
| [ACCESSIBILITY_CHECKLIST.md](docs/ACCESSIBILITY_CHECKLIST.md) | Accessibility target and testable requirements |
| [QA_CHECKLIST.md](docs/QA_CHECKLIST.md) | Master audit prompts, test plan, legal/privacy and compliance audit |
| [DEVELOPMENT_ROADMAP.md](docs/DEVELOPMENT_ROADMAP.md) | Tools, SDLC, delivery workflow, priorities and Antigravity operating rules |

## Confirmed business identity and contact details

Owner-provided details (14 December 2026):

- Brand/business name: **Malar's Makeover Studio**
- Artist/owner name: **Malarvizhi**
- Instagram: https://www.instagram.com/malarsmakeover/
- Phone contact supplied: **+91 6382196722** (on WhatsApp, owner-confirmed; test the link)
- Location/service-area wording: **Chennai, India; Guduvanchery, Chennai; open to travel.**

Use the supplied contact details consistently where appropriate. Before publishing a click-to-WhatsApp action, test that the existing link opens the intended conversation. Do not invent a street address, postal code, opening hours, email address or travel radius. “Open to travel” does not imply unlimited coverage; confirm travel availability and charges for each enquiry.

## Existing application facts

Verified from the current repository at the time these documents were prepared:

- Application path: `web/studio-website/`
- Framework: React 18 + TypeScript + Vite 6.
- Main application entry: `src/main.tsx`; application composition: `src/App.tsx`.
- Current UI is primarily a single-page, section-based experience with in-page navigation.
- Existing major sections/components include the hero, services, artist/about, lookbook, packages, FAQ, consultation/booking and footer.
- Booking/service configuration is centralised in `src/config/bookingConfig.ts`.
- Public-facing content, navigation, contact/social details, service cards and package display data are in `src/data/studioData.ts`.
- Vite currently uses `base: './'`; preserve and test this deployment assumption.
- Existing dependencies include React, Motion, GSAP, Lucide React and Hugeicons. Do not add replacements without a concrete need.

These facts describe the checked repository snapshot; verify them again before a future major refactor.

## Project rules

- Do not recreate the website from scratch.
- Preserve working features and the existing architecture unless evidence justifies a change.
- Do not edit `dist/` directly; it is generated build output.
- Do not modify dependencies, deployment settings or public business policies casually.
- Do not generate AI images of brides, models or makeup clients. Use owner-supplied, permission-cleared photography or clearly labelled neutral placeholders.
- Do not invent credentials, years of experience, client counts, testimonials, availability, addresses, prices or service inclusions.
- Treat prices, booking advance, cancellation terms and other commercial policies currently present in code as configured website data that still requires explicit owner confirmation before being treated as approved policy.
- Do not claim that a tool, test, deployment or audit has succeeded unless it has actually been run and its result recorded.

## Initial Antigravity instruction

Before changing anything, read all nine documents in `docs/`, inspect the current application and project skills/rules, and produce an evidence-based audit. Use PASS, PARTIAL, FAIL, NOT VERIFIED or NOT APPLICABLE; assign P0–P3 priorities; include file paths and evidence. Do not edit, delete, refactor, install, or deploy during the initial audit. Present findings and a proposed implementation plan for owner approval.

## Change control

For each approved implementation stage:

1. State the requirement and expected user benefit.
2. Identify affected files and risks.
3. Make the smallest coherent change.
4. Run relevant checks and record actual results.
5. Test desktop and mobile behaviour.
6. Update these documents when an approved requirement or decision changes.
7. Summarise changed files, tests, unresolved issues and rollback considerations.

## Source-of-truth order

1. Explicit owner-approved decisions in the current project.
2. Official repository brand assets and logo guide for brand identity.
3. Current application source for what is implemented today.
4. These nine project documents for product intent and acceptance criteria.
5. External references for inspiration and audit prompts only; never let them override owner-approved requirements.

If sources conflict, do not silently choose. Report the conflict and request an owner decision.
