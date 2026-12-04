# GoKwik Checkout — Proper Setup Guide

**Saroni Wellness (Welnaceuticals)** — grounded in the actual code (`backend/src/services/gokwik.service.js`, `backend/src/routes/gokwik.routes.js`, `frontend/src/app/checkout/page.tsx`).
Merchant-side facts (dashboard, credentials) per GoKwik's own docs: gokwik.co/integrations and their API PDF (`cdn.gokwik.co/rto-doc/rto-predict-api.pdf`), which states *appid & appsecret are made available on the Merchant Dashboard*.

---

## 1. How checkout works in this project (what you're switching on)

```
Customer logs in  →  Address step  →  Payment step (GoKwik | COD)
        │
        ▼ "Continue to GoKwik Checkout"
POST /api/v1/orders            ← internal order created (PENDING, UNPAID) — the authority
POST /api/v1/payments/gokwik/session
        │                       (if GoKwik not configured → 503, order stays UNPAID, honest notice)
        ▼
Browser redirected to GoKwik hosted checkout (checkout_url / redirect_url)
        │  customer pays there (UPI / cards / wallets / netbanking)
        ▼
POST /api/v1/payments/gokwik/webhook   ← THE ONLY payment confirmation authority
        │  HMAC-SHA256 signature-verified, idempotent, amount-checked
        ▼
Order → paymentStatus COMPLETED, status CONFIRMED
```

Key design points already implemented:
- **Login is required before checkout by design** — `/checkout` redirects to `/auth/login?redirect=/checkout`. That login page you saw is correct behaviour, not a bug.
- **Without GoKwik keys the flow still works honestly**: the order is saved as **unpaid** with a notice, and **COD works fully** (₹40 handling fee) — no fake payment success is ever possible.
- The frontend success callback is **never trusted**; only the verified webhook confirms payment.

### 1.1 Every environment variable — what it is & where to find it in GoKwik

| Variable | What it is | Where to find it in GoKwik | Required? |
|---|---|---|---|
| `GOKWIK_APP_ID` | Merchant app identifier (`appid`) | **GoKwik Merchant Dashboard** — GoKwik's own published API docs state *appid & appsecret are made available on the Merchant Dashboard*. If you don't have dashboard access yet, your integration manager issues them during onboarding. | ✅ Yes — this alone flips `isConfigured` |
| `GOKWIK_APP_SECRET` | Merchant secret (`appsecret`) | Same dashboard page as the appid | ✅ Yes |
| `GOKWIK_ENV` | `sandbox` or `production` | You choose it — always start with `sandbox` | ✅ Yes (defaults to sandbox) |
| `GOKWIK_SESSION_URL` | Checkout-session creation endpoint | **Not publicly documented / not self-serve** — your GoKwik integration manager shares the exact URL in your integration contract. This codebase deliberately never guesses it. | ✅ Yes for online payments |
| `GOKWIK_WEBHOOK_SECRET` | Secret GoKwik signs webhooks with | Same integration contract (falls back to `GOKWIK_APP_SECRET` if unset) | Recommended |
| `GOKWIK_WEBHOOK_HEADER` | Header carrying the webhook signature | Ask your integration manager which header they sign; default `x-gokwik-signature` | Optional |
| `GOKWIK_AUTH_HEADER_NAME` | Header carrying the app id on session calls | From the contract; default `X-App-Id` | Optional |
| `GOKWIK_AUTH_HEADER_PREFIX` | Prefix before the secret (e.g. `Bearer`) | From the contract; default empty | Optional |

**Honest note:** GoKwik onboarding is sales-led (KYC, contract). I verified the *dashboard-sourced appid/appsecret* against their own published API PDF; the exact session endpoint is **not** publicly verifiable — it must come from your contract. Until you have those values, use **local test mode (§8)** to test the whole paid flow with zero GoKwik involvement.

## 2. Prerequisites (GoKwik side)

1. Sign up / onboard at **gokwik.co** (Sales/Integration team activates your merchant account — GoKwik onboards D2C brands with KYC).
2. Ask your GoKwik integration manager for the **custom-API / hosted-checkout integration** (this project uses a server-to-server session creation + hosted checkout redirect, not a Shopify/WooCommerce plugin).
3. From the **GoKwik Merchant Dashboard**, collect:
   - **App ID** (`appid`) and **App Secret** (`appsecret`)
   - The **checkout session creation endpoint URL** for your account (exact URL comes from your integration contract — this codebase intentionally does not guess it)
   - The **auth header convention** they expect (header name, and whether the secret is prefixed e.g. `Bearer …`)
   - The **webhook signature header name** and signing secret they will use

## 3. Fill `backend/.env`

```bash
# ── Required ─────────────────────────────────────────────
GOKWIK_APP_ID=<App ID from Merchant Dashboard>
GOKWIK_APP_SECRET=<App Secret from Merchant Dashboard>
GOKWIK_SESSION_URL=<exact session-creation endpoint from your GoKwik contract>

# ── Environment ──────────────────────────────────────────
GOKWIK_ENV=sandbox            # 'sandbox' for testing, 'production' to go live

# ── Webhook (only if different from defaults) ────────────
GOKWIK_WEBHOOK_SECRET=<signing secret GoKwik will send>
GOKWIK_WEBHOOK_HEADER=x-gokwik-signature   # header name GoKwik signs with

# ── Auth header (only if different from defaults) ────────
GOKWIK_AUTH_HEADER_NAME=X-App-Id           # header carrying the app id
GOKWIK_AUTH_HEADER_PREFIX=                 # e.g. 'Bearer' if the contract wants "Bearer <secret>"
```

Defaults if you omit the last four: auth headers `X-App-Id` / `X-App-Secret`, webhook header `x-gokwik-signature`, webhook secret falls back to `GOKWIK_APP_SECRET`.

Restart the backend (`npm run dev` / pm2 restart). `isConfigured` is read at boot.

## 4. Register the webhook with GoKwik

Give GoKwik your public webhook URL (from the Merchant Dashboard's webhook/developer section or via your integration manager):

```
POST https://api.<your-domain>.com/api/v1/payments/gokwik/webhook
```

Requirements the backend already enforces on every webhook call:
- HMAC-SHA256 over the **raw request body**, timing-safe comparison, header per `GOKWIK_WEBHOOK_HEADER`
- Duplicate events ignored (`Already processed`)
- Amount must match the order total (±0.50) or rejected; currency must be INR
- Only `status: SUCCESS` events confirm; failed events just log a status-history note
- Unrelated/garbage payloads get a neutral response — internals never leak

## 5. Test in sandbox → then go live

**Sandbox test checklist** (before flipping to production):

| # | Test | Expected |
|---|------|----------|
| 1 | No keys set → checkout with GoKwik | Order saved **unpaid** + honest notice (503) — already true today |
| 2 | COD order (no GoKwik needed) | Confirms normally with ₹40 fee — already true today |
| 3 | Keys set → GoKwik order | Redirected to GoKwik checkout (sandbox) |
| 4 | Pay in sandbox | Webhook arrives → order shows `CONFIRMED`, `paymentStatus COMPLETED` in Admin → Orders |
| 5 | Replay the same webhook (curl the saved payload) | `Already processed` — no double-confirmation |
| 6 | Tamper the signature | `401 Invalid signature` |
| 7 | Tamper the amount | `400 Amount mismatch` |
| 8 | Close GoKwik without paying | Order stays PENDING/UNPAID — correct (only webhook confirms) |

**Go live:** set `GOKWIK_ENV=production`, swap the session URL to the production endpoint, set the production `GOKWIK_WEBHOOK_SECRET`, restart, and repeat tests 3–8 with a ₹1 real transaction, then refund it.

## 6. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| `503 GOKWIK_NOT_CONFIGURED` | `GOKWIK_APP_ID` / `GOKWIK_APP_SECRET` missing at boot | Set both, restart backend |
| `503 session endpoint missing` | `GOKWIK_SESSION_URL` not set | Paste the contract's exact URL |
| `GOKWIK_SESSION_FAILED: 401/403` in backend log | Wrong credentials or auth header convention | Verify appid/appsecret + `GOKWIK_AUTH_HEADER_NAME/PREFIX` with GoKwik |
| Payment done but order stays PENDING | Webhook not registered / wrong secret / wrong header name | Re-register webhook URL; align `GOKWIK_WEBHOOK_SECRET` + `GOKWIK_WEBHOOK_HEADER`; check backend log for the request |
| `Amount mismatch` rejections | GoKwik sending gross vs net (fees) | Confirm with GoKwik which amount they post; order totals include shipping − discount + COD fee |
| Orders stuck as gateway `null` | Session created before this update | Old behaviour; new sessions stamp `paymentGateway: 'gokwik'` |

## 8. Local test mode — test the full paid flow with NO GoKwik account

`node scripts/gokwik-local-mock.mjs` runs a **fake GoKwik** on `localhost:4599`: it accepts the
backend's session call, serves a fake hosted-checkout page ("Pay now" / "Simulate failure"), and
sends **real-format signed webhooks** (HMAC-SHA256 over the raw body, configurable header) to your
backend — so signature verification, idempotency, amount checks and FAILED handling are all
genuinely exercised. Only the network hop to the real GoKwik is replaced.

**Steps:**

1. In `backend/.env` (local only):
```
GOKWIK_APP_ID=local-test
GOKWIK_APP_SECRET=local-test-secret
GOKWIK_ENV=sandbox
GOKWIK_SESSION_URL=http://localhost:4599/session
GOKWIK_WEBHOOK_SECRET=local-test-secret
```
2. Restart the backend, then run the mock: `node scripts/gokwik-local-mock.mjs`
3. Checkout in the storefront with **GoKwik** → the mock's fake checkout page opens → **✅ Pay now**
4. Order shows **CONFIRMED / paymentStatus COMPLETED** in Admin → Orders (webhook-confirmed)

**Automated verification** (what it checks — all verified passing on 2026-12-03):

```
node scripts/gokwik-local-e2e.js     # from repo root or backend/
```
| # | Check | Result |
|---|---|---|
| 1 | Session created via `POST /payments/gokwik/session` | ✅ 200 |
| 2 | Redirect to hosted checkout (mock) | ✅ 302 |
| 3 | Pay → signed webhook → order `CONFIRMED`/`COMPLETED` | ✅ |
| 4 | Webhook replay is idempotent | ✅ 200 "Already processed" |
| 5 | Tampered signature rejected | ✅ 401 |
| 6 | `FAILED` event leaves order unconfirmed | ✅ |
| 7 | Amount mismatch rejected | ✅ 400 |
| 8 | Session endpoint stamps `paymentGateway: gokwik` | ✅ |

**Going real:** replace the five local values with your contract values (§1.1), delete the mock
entries from `.env`, restart — same flow, real GoKwik. COD works with or without any of this.

## 7. Where it lives in the code

| File | Role |
|---|---|
| `backend/src/services/gokwik.service.js` | Config detection, session creation (unwraps `{session:{…}}`/`{data:{…}}` provider envelopes so `session.checkout_url` always reaches the frontend), webhook signature verification (timing-safe HMAC) |
| `backend/src/routes/gokwik.routes.js` | `POST /session` (auth-scoped, ownership-checked) + `POST /webhook` (idempotent, amount-checked) |
| `frontend/src/app/checkout/page.tsx` | Order-first flow, redirect to `checkout_url`/`redirect_url`, honest unpaid fallback |
| `frontend/src/components/checkout/PaymentStep.tsx` | GoKwik / COD choice, COD fee |
| `backend/src/server.js:265` | Mount point `/api/v1/payments/gokwik` |

Security posture: webhook secret via timing-safe comparison; the internal order is the single source of truth; confirmation only via verified webhook; no payment success is ever synthesized client-side.
