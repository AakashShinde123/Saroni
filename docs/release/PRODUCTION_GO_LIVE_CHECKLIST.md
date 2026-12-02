# PRODUCTION GO-LIVE CHECKLIST — Phase 23 (2026-12-02)

## Release gates
**Visual** — navbar frosted-glass ✓ · homepage approved ✓ · product stage (no white squares) ✓ · cards: consolidation outstanding (3 implementations) · mobile 2-col ✓ (spot-checked 390px via responsive classes; full matrix pending).
**Backend** — API suite 31/31 ✓ · DB integrity ✓ · auth ✓ · RBAC ✓ · external services: unconfigured ⛔.
**Commerce** — product ✓ · inventory ✓ · cart ✓ · checkout ✓ · payment verification (code) ✓ / (live) ⛔ · orders ✓ · refund lifecycle ⛔ (provider).
**Admin** — login ✓ · permissions (server-side design:*) ✓ / UI-side permission gating OUTSTANDING · products ✓ · inventory ✓ · orders ✓ · CMS/design ✓ · media ✓ (Cloudinary creds ⛔).
**Production** — env vars: placeholders present ⛔ · HTTPS (Railway) ✓ · DB backup ⛔ · migrations in deploy path ⛔ · monitoring (Sentry DSN) ⛔ · rollback plan ✓ (documented).

## Blockers before ANY public production traffic (owner)
1. Replace placeholder JWT/COOKIE secrets with strong random values.
2. Provide credentials: Razorpay (or Easebuzz sandbox), Firebase project id/service account, Cloudinary, MSG91, Sentry.
3. Decide GoKwik scope + provide contract/keys (currently NOT IMPLEMENTED — documented, not fabricated).
4. Add `prisma migrate deploy` + Neon backups to deploy path.
5. Sign webhooks (chatbot/WATI/Exotel) or firewall them.
6. Wire admin UI permission gating (server already enforces).
7. Confirm real product catalogue/pricing/claims (current data is sample seed).

**Gate rule honored:** no gate above is marked pass without evidence; unverified items are explicit.
