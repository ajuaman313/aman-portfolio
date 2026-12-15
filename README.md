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
