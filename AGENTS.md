# AGENTS.md — Portfolio project instructions

## Mission
Build a polished, distinctive personal portfolio for Aman, an Electronics and Communication Engineering student/engineer with a creative mindset. It must feel art-directed and professional, not like a generic AI template.

## Mandatory workflow
1. Read `docs/ARCHITECTURE.md` and `docs/DESIGN_SPEC.md` before coding.
2. Treat those documents and the owner's latest decisions as the source of truth.
3. Work in small phases. Inspect the repository before each phase and report the planned changes.
4. Do not rebuild the whole project to fix a local issue. Preserve working code.
5. Do not add dependencies, services, paid plans, analytics, tracking or features without explaining why and asking first.
6. Never invent personal facts, qualifications, project results, dates, awards, employment history or proficiency claims. Use clearly labelled placeholders.
7. Never put passwords, secrets, API tokens or private keys in source code, frontend bundles, committed files, logs, screenshots or prompts.
8. Never use a date of birth or phone number as an administrator password. Configure production secrets through Cloudflare secret settings.
9. Do not claim a feature works until implemented and tested.
10. Keep the project within free-tier allowances. Do not enable billing or paid resources. Stop and ask if a requirement cannot safely fit free limits.
11. Use accessible semantic HTML, keyboard navigation, visible focus states and adequate contrast.
12. Desktop is the priority; mobile is second. Admin editing is desktop-only; show a clear desktop-required message on small screens.
13. Use TypeScript types for content models and validate untrusted input server-side.
14. Use parameterised database statements. Authorize every admin API endpoint, not just the admin page.
15. Run type-check, lint, tests and production build before declaring a phase complete.
16. After each phase, report completed work, changed files, tests/results, known issues and the next step. Do not start the next phase automatically.

## Phases
- Phase 0: inspect repository and environment only.
- Phase 1: scaffold app and deployment pipeline.
- Phase 2: design system and application shell.
- Phase 3: public portfolio pages and navigation.
- Phase 4: backend, D1, R2 and content API.
- Phase 5: single-admin authentication and authorization.
- Phase 6: admin content management and publishing.
- Phase 7: backup, security, accessibility and responsive testing.
- Phase 8: deployment verification and handover.

Do not combine phases into one giant task.

## Content requirements
- Skills: flat collection, no categories. Skill-name boxes and a separate proficiency/progress list; these are independently managed.
- Achievements: text-only; no achievement image upload.
- Uploads: only About profile photograph and CV. No project images, attachments, videos or general media library.
- Projects: individual detail pages; technology tags; GitHub link; editable duration and status; featured selection; search; no category filters.
- Profile: name, title, introduction, biography, current focus, contact/social links and availability indicator editable where specified.
- Education: timeline/roadmap presentation.
- Resume: top-toolbar shortcut downloads the PDF; About page also offers download. No online PDF preview.
- Save Draft and Publish Changes. Confirm before destructive deletion.
- Admin visual settings: font choices only. Theme, accent colour, layout, spacing and card styling are not admin-editable.

## Design requirements
- Follow `docs/DESIGN_SPEC.md`.
- Charcoal Explorer-inspired visual language.
- Purple `#330072` is a restrained accent, not a large button fill or dominant colour.
- Home page only: subtle low-opacity resistor/diode/capacitor/circuit-symbol forms with gentle floating motion. No space theme, starfield, waveforms or busy electronics wallpaper.
- Desktop cursor: central dot and circular outer ring; ring contracts slightly over interactive elements. Disable on touch devices.
- No scroll-triggered fade/slide section animations. Subtle card hover, button states and restrained page transitions are allowed.
- Prefer squared/low-radius surfaces, careful spacing and expressive name typography.
- Do not use excessive gradients, glassmorphism, glowing neon, huge rounded cards, generic stock photos or gratuitous animation.

## Security
- Public portfolio content and frontend code are inspectable by anyone.
- Admin authentication must be server-side, with secure secret handling, secure HttpOnly/Secure/SameSite cookies, CSRF protection appropriate to the architecture, rate limiting, session expiry and logout.
- Never store admin password in localStorage or sessionStorage.
- Protect every admin API endpoint; hiding the admin route is not security.
- Use generic development credentials only. Configure production secrets after the owner has secured them.

## Free-tier and deployment guardrails
- GitHub is source code/version control, not the live content database.
- Prefer Cloudflare Pages + Pages Functions connected to GitHub. Do not send password forms from a GitHub Pages-hosted login page: GitHub Pages docs caution against sensitive transactions such as password submission.
- Use D1 for structured content and R2 Standard for the two permitted uploads and manual backup bundles if needed.
- Verify current official free limits during implementation. Avoid unnecessary polling and expensive queries.
- D1 Time Travel on Workers Free currently provides seven days of point-in-time recovery where supported. This does not back up R2 objects.
- Provide an admin action to export a portable backup containing content and the two managed files, plus a documented restore process. Do not create scheduled backup services unless free eligibility is verified.
- Never enable paid billing or automatic spend without explicit owner approval.
- Never commit `.env`, `.dev.vars`, secrets, local database files or backup archives.

## Definition of done
A phase is complete only when acceptance criteria are met, the app builds, relevant tests pass and the owner receives a plain-language report. A pretty mockup with nonfunctional controls is not complete.
