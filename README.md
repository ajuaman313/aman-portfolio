# Portfolio foundation pack

This pack contains the initial instructions and planning documents for the portfolio.

## Files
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

## How to use
1. Create a GitHub repository.
2. Copy `AGENTS.md` into the repository root.
3. Copy the `docs` folder into the repository root.
4. Open the repository in Codex.
5. Ask Codex to read these files and perform Phase 0 only: inspect the repository and report its environment. Do not ask it to build the whole site yet.

GitHub is the source-control platform. Cloudflare Pages + Pages Functions is the recommended host/runtime because this password-protected app needs server-side login handling; GitHub Pages documentation cautions against sensitive transactions such as password submission.
