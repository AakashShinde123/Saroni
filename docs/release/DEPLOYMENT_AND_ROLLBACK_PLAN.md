# DEPLOYMENT & ROLLBACK PLAN — Phase 21/22 (2026-12-02)

## Current deployment surfaces
- **Railway** (root railway.toml): nixpacks; backend build `cd backend && npm install && npx prisma generate`, start `bash start.sh`; healthcheck `/health` (timeout 180s). Frontend: node20, `npm run build`, healthcheck `/health` (exists as a route ✓).
- **docker-compose** (local): postgres:16 + backend + frontend (standalone), env_file backend/.env, uploads volume.
- Environments: single main branch; NO staging config — create a Railway staging environment + Neon branch before go-live (spec Phase 22).

## Deploy procedure (recommended)
1. CI gate: typecheck → lint → build → API suite (add workflow; suite exists at `scripts/api_integration_test.mjs`).
2. Backup: Neon point-in-time restore check or `pg_dump $DATABASE_URL > backup-$(date).sql` immediately before deploy.
3. Deploy backend → verify `/health` + `docs/testing` suite against staging URL.
4. Run `npx prisma migrate deploy` (only after migrations are baselined — current drift documented in DATABASE_AUDIT; additive-only changes since).
5. Deploy frontend → smoke: admin login, homepage, one COD order in staging.
6. Tag release `release-YYYYMMDD-HHMM` in git.

## Rollback
- Railway: redeploy previous tagged commit (platform keeps images).
- DB: restore from the pre-deploy backup (Neon PITR). Schema changes this session are additive/nullable → old code runs safely against new schema, enabling code-only rollback.
- Never run destructive migrations in production without explicit owner authorization (spec rule).

## Monitoring & backups (currently missing — owner actions)
SENTRY_DSN (scrubbing pre-configured), uptime check on /health, Neon backup schedule, log retention on Railway.
