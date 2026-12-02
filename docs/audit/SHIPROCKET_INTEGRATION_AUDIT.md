# SHIPROCKET INTEGRATION AUDIT — 2026-12-02

## Status: IMPLEMENTED BUT NOT EXTERNALLY VERIFIED (BLOCKED BY CREDENTIALS)

**Implemented (env-guarded, uses Shiprocket's public documented v1 API):**
- `backend/src/services/shiprocket.service.js` — auth token caching (10-day token, early refresh), serviceability, shipment-order creation, AWB assignment (courier optional), AWB tracking, manifest, cancellation. Honest 503s when `SHIPROCKET_EMAIL`/`SHIPROCKET_PASSWORD` absent.
- `backend/src/routes/shipping.routes.js` — admin: eligible-orders, create-shipment+AWB (idempotent via upsert — no duplicate shipments), shipments list, serviceability, pickup/manifest, AWB track · customer: order tracking (ownership-enforced) · webhook.
- Webhook `POST /webhooks/shiprocket/webhook` — `x-api-key` timing-safe token check, stage-ranking so out-of-order/retried events never move a shipment backwards, DELIVERED writes order history.
- DB: additive `Shipment` model (awb, courier, label, manifest, ETA, tracking history, raw payload) — pushed to Neon, client regenerated.
- Admin UI: **Shipments** page (`/admin/shipments` — eligible orders + one-click create, shipments table with AWB/status/label links) added to sidebar.
- Rules honored: shipments only for CONFIRMED/PROCESSING/PACKED orders with valid payment; payment/order/shipping states kept separate; no fabricated delivery dates (ETA only when provider supplies it).

**Verification:** API suite asserts 401 guards + honest degradation (`last-run.json`). Live provider flows (real AWB, label, pickup, tracking) require merchant credentials — do not mark verified until sandbox test completes.
**Owner actions:** set SHIPROCKET_EMAIL, SHIPROCKET_PASSWORD, SHIPROCKET_PICKUP_PINCODE, SHIPROCKET_PICKUP_LOCATION, SHIPROCKET_WEBHOOK_TOKEN; configure the webhook URL `https://<api>/webhooks/shiprocket/webhook` in the Shiprocket dashboard.
