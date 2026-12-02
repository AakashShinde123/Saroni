# COMMERCE ORDER PAYMENT SHIPPING FLOW — 2026-12-02

CUSTOMER → storefront (cart, TanStack-cached catalog) → POST /orders
  [TX] atomic stock guard → decrement → order+items+history → coupon usage → cart clear
→ checkout: COD → PENDING (pay on delivery) · GoKwik → /payments/gokwik/session
  → GoKwik checkout (hosted) → webhook (signature+idempotency+amount/currency checks)
  → order CONFIRMED — the webhook is the only payment authority (PART 13 rule 3)
→ ADMIN dashboard → Shipments page → POST /shipping/orders/:id/shipment
  (eligible statuses only; idempotent; Shiprocket order+AWB; label/manifest links)
→ Shiprocket pickup → webhook stage updates (rank-guarded) → tracking on order page
→ DELIVERED → order history.

Authoritative internal order (rule 1) · provider refs in paymentData/shipment (rule 2) · server-side verification (3) · shipment only for eligible orders (4) · atomic stock (5/6) · no duplicate orders (transaction+unique orderNumber) (7) · no duplicate shipments (upsert guard) (8) · no incorrect payment status (webhook-only) (9) · tracking privacy (ownership-checked customer endpoint) (10) · admin history (statusHistory + shipment rawPayload) (11).
