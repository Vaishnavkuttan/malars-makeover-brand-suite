# Malar's Makeover Studio: agent rules

Existing React 18 + TypeScript + Vite 6 site. Do not rebuild it from scratch.

## Before any task
Read `README.md`, then the files in `docs/` relevant to the task. For an audit, read all nine.
Master prompts (audit, dual-reference review, implementation) are in `docs/QA_CHECKLIST.md`.

## Always
- Audit first. Change code only for items the owner has approved.
- Preserve working functionality and the current architecture.
- Explain and get approval before deleting, overwriting or restructuring files.
- Never edit `dist/`. Never deploy without explicit approval.
- No unnecessary dependencies.
- No AI-generated brides, models or clients. Use owner photos or neutral placeholders.
- Never invent prices, packages, contacts, testimonials, qualifications or claims.
- Mark unconfirmed information "NEEDS OWNER APPROVAL".
- Never report a check as passed unless you ran it.
- Update `docs/` when an approved requirement or decision changes.
- Keep `localStorage` theme key `'malars-studio-theme'` (`'light' | 'dark' | 'system'`) in sync across `index.html`, React components, and standalone `public/` pages (e.g., `404.html`).
- Ensure standalone `public/` pages resolve links for both local (`./`) and GitHub Pages (`/malars-makeover-brand-suite/`) base paths and avoid external React CDN scripts.
- Never run `git commit` or `git push`; the owner manages all commits and pushes via GitHub Desktop from `D:\malars-makeover-brand-suite`.
- On Windows PowerShell 5.1, chain commands with `; if ($LASTEXITCODE -eq 0) { ... }` (never `&&`/`||`) and invoke `.\node_modules\.bin\tsc.cmd` and `.\node_modules\.bin\vite.cmd` directly instead of `.ps1` shims.
