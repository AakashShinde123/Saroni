# DATABASE FLOW MAP — Phase 13 (2026-12-02)

```
ADMIN → Product form → validation (admin.routes.js) → Product + ProductImage rows
      → publish → storefront GET /products (paginated, include images/_count)

CUSTOMER → CartContext (localStorage) → POST /orders {items,addressId,payment}
   [TX] product.updateMany(stock≥qty → decrement, salesCount+)
   [TX] order.create(items, history PENDING)
   [TX] coupon.usageCount+ · cartItem.deleteMany
   → notifications (MSG91/WATI, best-effort, outside TX)
   → admin dashboard/orders (GET /admin/orders, /admin/orders/:id)

PAYMENT (Razorpay) → create-order binds gatewayOrderId→order.paymentData
   → /razorpay/verify: ownership check → gateway-order binding → signature → idempotent COMPLETED
   → webhook /webhooks/razorpay: signature-verified → paymentData path update
PAYMENT (Easebuzz) → initiate → provider → POST /eazebuzz/callback (hash verify, idempotent)
   → browser surl/furl → /orders?status=…

RETURN → POST /returns (eligibility check) → admin approve/reject/complete
CANCELLATION → [TX] order CANCELLED + statusHistory + stock increment

MEDIA → admin upload → Cloudinary (or local fallback) → MediaAsset + Revision
DESIGN → DesignConfig draft → publish (TX) → DesignRevision audit → storefront config API
SUPPORT/RETURNS → tickets/messages, return requests (admin endpoints verified live)
MEDICAL (HIPAA) → encrypted analysis payloads + MedicalAccessLog + consent records
```
Key invariant after 2026-12-02: **no order mutation path changes stock/coupons outside a transaction**, and payment confirmation cannot be triggered for an order the caller does not own or with a gateway reference that was not issued for that order.
