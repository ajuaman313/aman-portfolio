# Aman Portfolio

Phase 4 connects the public portfolio to local Pages Functions and D1. The sample data lives in `src/content.ts`. Replace sample links, text and `public/sample-resume.pdf` before publishing. No Cloudflare account, secrets or database are needed for local development.

## Local development

Use Node.js 24 (see `.node-version`) and npm. From the repository root run `npm ci`, then `npm run dev`. Open the local URL printed by Vite. The app self-hosts Syne, Inter and IBM Plex Mono from Fontsource with their licences in `public/fonts/`.

Run `npm run check` for ESLint, Vitest, strict TypeScript checking and a production build. Run `npm run preview` to serve the resulting `dist/` locally.

## Local Cloudflare workflow

Use Node 24 and run `npm ci`. These commands run a pinned Wrangler CLI via npx. The first run downloads it. No Cloudflare login or remote database is required.

1. Run `npm run db:migrate` to initialize local D1.
2. Run `npm run db:seed` to insert missing sample records. Existing documents are preserved.
3. Run `npm run dev:pages` to build and serve the integrated site on 127.0.0.1 port 8788.
4. In another terminal run `npm run test:api` against the freshly seeded sample. Run `npm run check` for lint, unit and SQLite checks, types and build.

Wrangler keeps local state under ignored `.wrangler/`. The all-zero binding ID is for local development only. The ordinary Vite server uses the static fixture. Use Pages for backend testing.

Only `/api/*` invokes Functions. GET `/api/content` returns one validated published snapshot with two file-presence flags. GET `/api/resume` downloads the published PDF. GET `/api/portrait` serves the published JPEG or PNG when present. Missing records return 404. There are no HTTP write routes. The sample PDF in public is a fictional static fixture. Never place private files or draft records in public or the frontend bundle.

D1 stores one JSON document per stage (500,000 bytes maximum) and binary chunks of up to 500,000 bytes per stage and slot. Use splitAsset after validation and replace all parts of a file in one atomic batch. Future publishing must transfer the document and both slots together using an atomic D1 batch. The database checks size, MIME type and file signatures. Full file parsing and authenticated upload validation are required before accepting user uploads.

## Cloudflare Pages settings for future deployment

After deployment approval, connect this GitHub repository through Pages Git integration. Use the repository root, production branch `main`, build command `npm run check` and output directory `dist`. Use the Node version in `.node-version`. Review preview branch settings before enabling builds. Before deployment replace the local placeholder in `wrangler.jsonc` with an approved D1 binding, apply migrations and verify the production CPU budget for file reads. Keep test data separate from production.

Keep local variables in ignored `.env.local` or `.dev.vars` files. Never put secrets in client code or `VITE_` variables. Future server credentials belong in Cloudflare secrets.

## Project references

- `AGENTS.md` — permanent instructions Codex should follow.
- `docs/ARCHITECTURE.md` — technical architecture and free-tier guardrails.
- `docs/DESIGN_SPEC.md` — visual and interaction requirements.

## Confirmed owner decisions
- Skills: flat collection, no categories.
- Proficiency indicators: separate collection, managed independently.
- Achievements: text-only.
- Uploads: About portrait and CV only.
- Backups: enabled. Use D1's built-in seven-day Time Travel where supported, plus a manual full backup export/restore feature that includes content and the two managed files. Keep a copy of exported bundles locally.
- One administrator; no registration or third-party login.
- Credentials must be Cloudflare secrets. Never use a date of birth or phone number as the password.
- Keep services within free-tier allowances; do not enable paid billing.

R2 remains disabled. Local D1 caps portrait storage at 5,000,000 bytes and PDF storage at 10,000,000 bytes per stage. The architecture document describes the original storage proposal.

## Phase 5 — Single administrator

Use the integrated Pages workflow above. Plain Vite and archived HTML previews cannot authenticate. Open the profile icon on desktop or visit `/admin`. The authenticated editor is available at desktop widths of 1024 CSS pixels or more.

### Credentials

Choose one fixed username and generate a unique random 32-character password in a password manager. Save both there. Do not reuse personal details or credentials from a shared document. The server requires a configured password of at least 24 characters and rejects all-numeric secrets. Use an ASCII username of up to 100 characters and an ASCII password of up to 256 characters.

For local testing only, set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in the ignored root `.dev.vars` file, one NAME=value entry per line. Use development-only credentials. Restart Wrangler after changes. Leave production credentials out of this file. No default account is built in.

Before an approved deployment, use the Pages project's production **Settings → Variables and Secrets**. Add both names as encrypted secrets and redeploy. Never prefix either with VITE_, place them in source, or expose them to preview deployments. Use separate secrets and databases if previews need authentication. Missing secrets disable authentication. Use HTTPS in production.

### Access and recovery

Login and logout require a matching Origin and a custom request header. Login uses a server-side Cloudflare secret and Web Crypto HMAC verification. D1 stores only a keyed digest of the random session token. The browser uses a Secure, HttpOnly, SameSite=Strict session cookie. Each login replaces the previous session. Server checks expire access after 30 minutes without authenticated API activity or eight hours total. Throttling allows five unsuccessful attempts per IP and 30 total attempts across the site per ten-minute window. Sign out before leaving a shared device.

If access is lost or a secret is exposed, secure the Cloudflare account first, replace the production password secret with a fresh random value, redeploy and verify that the old session fails. To revoke all sessions immediately, run `DELETE FROM admin_session WHERE id=1;` in the correct D1 console. Avoid restoring compromised credentials. There is no public reset, registration or phone login.

## Phase 6 — Desktop editing

Run the migrations before starting Pages. The administrator route requires the local credentials described above. After signing in, edit any section and use Save Draft to keep changes private. Publish Changes commits the current edits and both managed files in one transaction. Visitors see the new version on reload. A stale draft revision is rejected. Avoid concurrent editors. Unsaved edits can be lost when the session expires.

Use JPEG or PNG up to 5,000,000 bytes and 25 megapixels, or PDF up to 10,000,000 bytes. The API checks size, MIME and structure. These checks are not malware scanning or full document decoding. Only upload trusted files. Verify production Worker limits before launch. The admin interface is hidden on small screens. Server authorization is mandatory regardless of device size.

The offline review package uses local SQLite and the same route handlers. It is for private testing only. The generated login file and database must stay private. Edits do not sync to Cloudflare, GitHub or the standalone public HTML.

## Phase 7 – manual backups and recovery

In the desktop editor, save pending work and open **Backups**. Download the saved draft and published version separately if they differ. Each .aman file includes one content snapshot, its artwork settings and the associated portrait and résumé when present. Keep copies on a private device before major edits and periodically thereafter. Keep the original uploads too. The files are unencrypted and exclude passwords, sessions and Cloudflare settings.

To recover, first download the current versions. Choose a trusted .aman file under **Backups** and confirm loading it. This replaces unsaved edits in the editor. Missing files are marked for removal. Inspect the content and Files section. Reload without saving to cancel, or choose **Save Draft** to validate and persist it. Verify the saved draft before choosing **Publish Changes** and confirming. A new installation requires the normal migrations, initial data and admin secrets first. Restore the published version first, publish it, then restore any different draft and save it without publishing.

Bundle version 1 contains a 64-character SHA-256 hex digest of the remaining bytes, a UTF-8 JSON manifest terminated by LF, then original portrait and résumé bytes in order. The digest detects corruption, not authenticity. Use only your own files. Exports run on demand without scheduled storage or R2.

Under **Artwork**, 100% matches the original motion. Intensity controls displacement and speed controls playback. Visitor pause and reduced-motion preferences take precedence.
