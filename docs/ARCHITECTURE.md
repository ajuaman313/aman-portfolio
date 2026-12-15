# Architecture — Aman Portfolio

## 1. Product
A public Explorer-inspired portfolio with a separate administrator area. The owner is a non-developer and must manage the specified content without editing source code.

## 2. Recommended deployment
- GitHub repository: source code, instructions, docs, migrations and version history.
- Cloudflare Pages: serves the frontend and same-origin Pages Functions/API; connect the repository for deployments.
- Pages Functions: server-side API routes, authentication, validation and authorization.
- Cloudflare D1: structured portfolio content and draft/published state.
- Cloudflare R2 Standard: About profile photograph and CV only; no general media library.
- GitHub integration/Actions: build and deploy on approved pushes.

**Important:** GitHub Pages is not the recommended host because the application includes password-based admin login. GitHub Pages documentation cautions against using Pages for sensitive transactions such as sending passwords. Keep GitHub as the repository; host the application on Cloudflare Pages so login and API handling are server-side.

## 3. Frontend
- React + TypeScript; Vite unless repository constraints justify otherwise.
- Lightweight routing.
- Explorer shell remains fixed while central workspace changes.
- Desktop-first responsive layout.
- Mobile: collapsible sidebar drawer, hide desktop tabs/status bar/custom cursor, keep search, show projects as a vertical list.
- Admin is a separate route/page with its own sidebar and desktop-only editing.

## 4. Content model
Use typed models and D1 tables. Keep drafts separate from published content or use a clear version/status model. Public API returns published content only.

Suggested entities:
- `profile`: name, title, introduction, biography, current focus, availability, contact details, social links, selected font identifiers.
- `projects`: title, slug, summary, description, technologies/tags, GitHub URL, duration, status, featured flag.
- `skills`: flat list of skill names; no categories.
- `proficiencies`: separate list of label and percentage; not automatically linked to skill-box entries.
- `experience`: organisation, role, dates, description, optional links.
- `education`: institution, qualification, dates, description.
- `certifications`: name, issuer, date, credential URL.
- `achievements`: text-only title, description, date/optional link.
- `site_settings`: availability indicator and allowed font selections.
- draft/published content state.

Do not create skill categories, achievement image fields, or project media fields.

## 5. Uploads
Only two managed upload slots:
1. About profile photograph.
2. CV PDF.

Store in R2. Published CV must be publicly downloadable. Validate file type, size and content server-side; never trust filename or browser MIME type alone. Show recommended image dimensions and file-size guidance. No automatic image processing is required.

## 6. Authentication
- Exactly one administrator.
- Fixed username/identifier selected by owner; no email login, registration, OAuth or multiple roles.
- Password configured as a Cloudflare secret, never in repository/frontend.
- Use secure server-side verification and a strong password hash/secret design.
- Secure HttpOnly, Secure, SameSite cookies and server-side session validation.
- Expire sessions after inactivity and require login for a new session.
- Rate-limit failed attempts; use generic error messages.
- Protect every admin API endpoint.
- Include logout and an emergency credential-rotation procedure outside the dashboard, even if routine password changes are not exposed.

## 7. Draft/publish
- Admin edits draft content.
- Save Draft persists without changing public content.
- Publish validates and promotes draft to published version.
- Public API serves published content only.
- Confirm destructive deletions.
- No live preview system is required.

## 8. Backup and recovery — free-tier aware
The owner changed the original no-backup preference.
- Use Cloudflare D1 Time Travel for automatic database point-in-time recovery: Workers Free currently documents a seven-day recovery window, where supported.
- Add an admin action to export a portable backup bundle containing structured content and copies of the two managed files (profile photograph and CV).
- Provide a restore/import process with validation and explicit confirmation.
- D1 Time Travel does not protect R2 objects.
- Do not create scheduled R2 backup workflows until free-tier eligibility and resource consumption are verified.
- Explain simply: periodically download the backup bundle and keep it on the owner's computer. Retain originals of uploaded files too.
- Test export and restore before release.

## 9. Free-tier guardrails
Verify official pricing at implementation time. Official docs consulted 15 Dec 2026:
- Workers Free: 100,000 requests/day; 10 ms CPU time per invocation.
- D1 Free: 5 million rows read/day, 100,000 rows written/day, 5 GB total storage; daily limits reset at 00:00 UTC. Queries can fail until reset if limits are exceeded.
- R2 Standard Free: 10 GB-month storage, 1 million Class A operations/month, 10 million Class B operations/month; egress free.
- Pages static asset requests are free and unlimited; Pages Functions count against Workers Free request/CPU limits.
- GitHub Pages is available on GitHub Free for public repositories but is not the host for this password-protected app.
These are quotas, not unlimited use. Never enable paid plans or billing without explicit approval.

## 10. Quality and security
- Validate inputs server-side and use parameterised SQL.
- Add CSRF protections appropriate to cookie-authenticated mutations.
- Restrict CORS to same-origin unless documented otherwise.
- Set security headers, content-type checks and upload limits.
- Avoid exposing stack traces or secrets.
- Test public/admin access, expired sessions, rate limits, CRUD, uploads, search, routing, mobile layout, backup export and restore.
- Provide a README with setup/deployment steps and plain-language handover.

## 11. Out of scope
No visitor accounts, analytics, PWA, online CV preview, project media uploads, achievement images, skill categories, mobile admin editing, theme editor, or unverified paid/scheduled backup service. Contact may use ordinary email/social links.
