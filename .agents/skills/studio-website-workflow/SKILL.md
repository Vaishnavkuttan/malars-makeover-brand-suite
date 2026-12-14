---
name: studio-website-workflow
description: >-
  End-to-end workflow for auditing, enhancing, and verifying the Malar's Makeover
  Studio website (React 18 + TypeScript + Vite 6 + standalone public pages).
  Use when building new sections, updating brand/UX/SEO/a11y features, creating
  standalone public HTML pages (such as 404.html), or verifying production builds.
---

# Malar's Makeover Studio — Website Build & Enhancement Workflow

## 1. Documentation & Audit First
1. Read `web/studio-website/README.md` and `web/studio-website/AGENTS.md`.
2. Read the relevant specifications in `web/studio-website/docs/` (`PROJECT_BRIEF.md`, `BRAND_GUIDELINES.md`, `DESIGN_SYSTEM.md`, `WEBSITE_ARCHITECTURE.md`, `UX_REQUIREMENTS.md`, `SEO_REQUIREMENTS.md`, `ACCESSIBILITY_CHECKLIST.md`, `QA_CHECKLIST.md`, `DEVELOPMENT_ROADMAP.md`). For full audits, read all nine.
3. Produce a prioritized audit (`P0`–`P3`) and wait for explicit owner approval before editing code.

## 2. Brand, Content & Visual Invariants
- **Theme & Palette**: Maintain Light (`Ivory` `#fdfaf5`) and Dark (`Maroon Night` `#26070c`) with Gold (`#d4af37`) accents and `Cormorant Garamond` + `Plus Jakarta Sans` typography. Sync via `localStorage` key `'malars-studio-theme'`.
- **Official Crest**: Use the verified butterfly-"M" SVG crest (`viewBox="66 80 268 244"`).
- **Photography**: Never use AI-generated brides, models, or clients. Use only owner-supplied photography or clean geometric/editorial SVG motifs.
- **Verified Details**: Only use owner-confirmed pricing, credentials (`Malarvizhi.`, `Plush Academy, Chennai (ISO 9001:2015 certified academy)`), and contact links (`+91 6382196722`, `https://wa.me/916382196722`, `https://www.instagram.com/malarsmakeover/`).

## 3. Architecture & Standalone `public/` Pages
- Preserve the existing React 18 + TypeScript + Vite 6 architecture—do not rebuild from scratch or add unnecessary dependencies.
- For standalone pages in `web/studio-website/public/` (e.g., `404.html`):
  - Write pure HTML/CSS/JS (no external React CDN).
  - Include `<meta name="robots" content="noindex" />` where appropriate.
  - Resolve internal links dynamically for both local (`./`) and GitHub Pages (`/malars-makeover-brand-suite/`) deployments.
  - Respect `@media (prefers-reduced-motion: reduce)` and provide `aria-live="polite"` feedback for interactive elements.

## 4. Verification & Git Handoff
1. Run type-check and production build from `D:\malars-makeover-brand-suite\web\studio-website`:
   ```powershell
   .\node_modules\.bin\tsc.cmd --noEmit; if ($LASTEXITCODE -eq 0) { .\node_modules\.bin\vite.cmd build }
   ```
2. Verify expected `dist/` outputs exist (e.g., `Test-Path "dist\404.html"`).
3. Never edit `dist/` directly and never run `git commit` or `git push`—the owner handles Git via GitHub Desktop.
