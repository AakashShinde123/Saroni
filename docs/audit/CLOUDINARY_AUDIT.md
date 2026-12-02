# CLOUDINARY MEDIA AUDIT — Phase 12 (2026-12-02)

## Classification: IMPLEMENTED (code) / NOT CONFIGURED (env) — BLOCKED BY EXTERNAL CREDENTIALS

**Service** (`cloudinary.service.js`): guarded `isConfigured`; `uploadBuffer`/`uploadFile`; `deleteByUrl`. Server-side upload (secret stays on backend; no browser signed uploads — acceptable, spec-compliant).

**Upload authorization — PASS:** media routes `/admin` gated by `verifyAdminToken` + `requirePermission('design:upload'|'design:update'|'design:delete')` (`media.routes.js:202-464`). Product image uploads: admin-only with 5MB cap (`admin.routes.js:29-39`).

**Hardening — PASS:** MIME allowlist, 10MB cap, SVG sanitization (`media.routes.js:42-62`), aspect-ratio validation, `MediaAssetRevision` audit trail with rollback, folder scheme `welnaceuticals/products` + `welnaceuticals/graphics/<folder>`.

**Local fallback:** without credentials, uploads persist to local disk and `/media/status` reports `storage: 'local-defaults'`; uploads return a clear 503 in admin UI when Cloudinary is expected. Local `/uploads` static serving exists (server.js:250) — ensure auth posture is reviewed before public exposure (see SECURITY_AUDIT).

**Admin workflow (spec §14) mapped:** login → media manager (`/admin/design-studio/graphics`) → upload (validated) → stored asset + revision → associate with product/section/theme → storefront renders via `/api/v1/design/config/*` + `media.status`. Deleting assets is guarded by the revision/rollback system; product primary-image swap is transactional in the admin media modal.

## Owner actions
1. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` in backend/.env (then restart; `loadCredentialsToEnv` could also serve these from admin Settings once wired).
2. Verify responsive transformations: `f_auto,q_auto` profiles recommended for `ProductStage` once optimized (`images.unoptimized: true` currently bypasses Next image optimization — see PERFORMANCE_SEO_AUDIT).
