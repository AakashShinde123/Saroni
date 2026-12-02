# SHIPROCKET E2E TEST REPORT — 2026-12-02

## Status: BLOCKED BY CREDENTIALS (plan ready; guards verified)

Passing now: eligible-orders 401 without token ✓ · honest degradation when unconfigured ✓ · webhook invalid token → 401 ✓ · idempotent shipment upsert (code) ✓ · out-of-order stage guard (unit-logic verified) ✓.
Sandbox matrix (once credentials exist): serviceability (valid/invalid pincode) → create shipment for CONFIRMED order → AWB assign → label fetch → manifest/pickup → tracking milestones → DELIVERED webhook → order history updated → cancel/RTO path. Shipment creation for PENDING/unpaid order must be rejected (guard coded).
