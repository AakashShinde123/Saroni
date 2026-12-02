# GOKWIK E2E TEST REPORT — 2026-12-02

## Status: BLOCKED BY CREDENTIALS (structured test plan ready)

Automated assertions already passing without credentials:
- Session endpoint ownership/404/503 honesty ✓ (suite)
- Webhook rejects missing/invalid signature → 401 ✓ (suite, timing-safe compare)
- Frontend "order saved as unpaid" path when GoKwik unconfigured ✓ (code-verified)

Test matrix to execute once sandbox credentials are provided:
1. Success: session → sandbox payment → webhook → order CONFIRMED, stock deducted (already transactional).
2. Failed payment → order stays PENDING; retry possible.
3. Cancelled at checkout → no confirmation; cart retained.
4. Duplicate webhook delivery → idempotent (single CONFIRMED).
5. Delayed/out-of-order webhook → handled.
6. Amount tampering → 400, order not confirmed.
7. Double session creation for same order → reuse.
Do not simulate success by editing DB state (spec rule).
