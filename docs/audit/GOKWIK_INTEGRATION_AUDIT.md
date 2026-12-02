# GOKWIK INTEGRATION AUDIT — Phase 9 (2026-12-02)

## Classification: NOT IMPLEMENTED — BLOCKED BY EXTERNAL CREDENTIALS/CONTRACT

A repository-wide search (`backend/src`, `frontend/src`, configs, docs) finds **zero** GoKwik references: no SDK, no service, no routes, no webhooks, no env keys, no merchant id.

## What exists instead
- Primary checkout: internal cart → COD or Razorpay/Easebuzz (Razorpay coded, unconfigured).
- No checkout-handoff/OTP-verification/abandoned-cart recovery layer.

## Required to implement (owner must provide)
1. GoKwik merchant credentials + App key/secret, enabled scope (Kwik Checkout? COD verification? tracking?).
2. The provider contract: checkout handoff URL/signing scheme, webhook signature method, order-sync API. Spec rule 8 ("verify the actual provider contract before changing implementation") forbids guessing.
3. A decision on how GoKwik coexists with the internal checkout (replace handoff vs. secondary lane).

## Safe groundwork already in place
- Internal payment lifecycle states and idempotent webhook patterns (Razorpay webhook route + this session's idempotency fixes) are the template for GoKwik webhook handling.
- Order model keeps provider refs in `paymentGateway`/`paymentData` JSON — no schema change needed to store GoKwik references.

**Do not fabricate a GoKwik integration.** When credentials + contract docs arrive, implementation is scoped to: service module, checkout handoff route, signed webhook route (rate-limited, idempotent), admin order-status sync.
