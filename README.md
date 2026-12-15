# Aman Portfolio

Phase 3 provides the public portfolio with sample content in `src/content.ts` and `src/Pages.tsx`. Replace sample links, text and `public/sample-resume.pdf` before publishing. No Cloudflare account, secrets or database are needed for local development.

## Local development

Use Node.js 24 (see `.node-version`) and npm. From the repository root run `npm ci`, then `npm run dev`. Open the local URL printed by Vite. The app self-hosts Syne, Inter and IBM Plex Mono from Fontsource with their licences in `public/fonts/`.

Run `npm run check` for ESLint, Vitest, strict TypeScript checking and a production build. Run `npm run preview` to serve the resulting `dist/` locally.

## Cloudflare Pages settings for future deployment

After deployment approval, connect this GitHub repository through Pages Git integration. Use the repository root, production branch `main`, build command `npm run check` and output directory `dist`. Use the Node version in `.node-version`. Review preview branch settings before enabling builds. No Wrangler configuration or resource bindings are needed for this static foundation.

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

R2 is deferred. Phase 4 will evaluate size-limited D1 file storage or another option without billing exposure before implementing uploads. The architecture document describes the original proposal.
