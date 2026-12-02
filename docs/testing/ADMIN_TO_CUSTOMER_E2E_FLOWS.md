# ADMIN-TO-CUSTOMER E2E FLOWS — Phase 16 (2026-12-02)

Evidence key: ✅ live-tested this session · 🔶 code-verified (real endpoints, not device/provider-tested) · ⛔ blocked.

**A. Product lifecycle** 🔶 — Admin form (products/new) → POST /admin/products → DB record → media upload (Cloudinary blocked ⛔ / local fallback 🔶) → publish → storefront listing/detail/search (✅ API-level).
**B. Inventory lifecycle** ✅ — admin inventory list/bulk-update; stock consumed atomically on order; oversell guard verified ✅; adjustment ledger missing (gap).
**C. Customer authentication** 🔶 — email/password verified ✅; Firebase OTP path coded + server-verified, device test ⛔ (no Firebase credentials).
**D. Customer purchase (COD)** ✅ — full chain verified by suite: login → address → order → stock TX → customer view → admin view → cancel → stock restore.
**D'. Customer purchase (gateway)** ⛔ — Razorpay/Easebuzz coded with server-side verification + idempotency; cannot complete without sandbox keys (owner).
**E. Order management** ✅ — admin orders list, status update, NEW /admin/orders/[id] detail with history; fulfillment statuses verified in UI.
**F. Cancellation/refund** ✅ (cancel+restock) · refund ops coded for Razorpay, provider-verified refund ⛔.
**G. CMS/Design publishing** ✅ — Design Studio draft→publish→rollback with revision audit; storefront config API consumed live.
**H. AI wellness** 🔶 — Vaidya chat/face-reading/medical endpoints implemented with consent + disclaimers; provider calls require GEMINI/ANTHROPIC keys ⛔.

Safety: no payment statuses were manually forced; every confirmed order came through real endpoints.
