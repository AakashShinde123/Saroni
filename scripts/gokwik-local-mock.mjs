#!/usr/bin/env node
/**
 * GOKWIK LOCAL TEST MODE — mock GoKwik checkout for local development.
 * ---------------------------------------------------------------------------
 * Lets you test the ENTIRE paid-checkout loop with NO GoKwik account:
 *
 *   backend session call ──► this mock (fake GoKwik) ──► fake hosted checkout page
 *          ▲                                                   │ "Pay now" / "Fail"
 *          │                                                   ▼
 *   order CONFIRMED  ◄── signed webhook ── POST /api/v1/payments/gokwik/webhook
 *
 * The webhook is signed exactly like the real one (HMAC-SHA256 over the raw
 * body, header name configurable) so the backend's verification, idempotency
 * and amount checks are genuinely exercised — only the network hop to GoKwik
 * is replaced.
 *
 * Usage:
 *   node scripts/gokwik-local-mock.mjs
 *   # options via env:
 *   #   MOCK_PORT=4599  BACKEND_URL=http://localhost:4000  FRONTEND_URL=http://localhost:3000
 *   #   GOKWIK_WEBHOOK_SECRET=<same as backend .env>  GOKWIK_WEBHOOK_HEADER=x-gokwik-signature
 *
 * LOCAL DEVELOPMENT ONLY — never run this in production.
 */

import http from 'node:http';
import crypto from 'node:crypto';

const PORT = Number(process.env.MOCK_PORT || 4599);
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const SECRET = process.env.GOKWIK_WEBHOOK_SECRET || process.env.GOKWIK_APP_SECRET || 'local-test-secret';
const SIG_HEADER = (process.env.GOKWIK_WEBHOOK_HEADER || 'x-gokwik-signature').toLowerCase();

// merchant_order_id → session payload captured from the backend's session call
const orders = new Map();

const log = (...a) => console.log('[gokwik-mock]', ...a);

function sign(body) {
  return crypto.createHmac('sha256', SECRET).update(body).digest('hex');
}

async function sendWebhook(payload) {
  const body = JSON.stringify(payload);
  try {
    const res = await fetch(`${BACKEND_URL}/api/v1/payments/gokwik/webhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', [SIG_HEADER]: sign(body) },
      body,
    });
    const text = await res.text();
    log(`webhook → ${res.status} ${text}`);
    return { status: res.status, text };
  } catch (err) {
    log(`webhook FAILED to reach backend at ${BACKEND_URL}: ${err.message}`);
    return { status: 0, text: `Backend unreachable at ${BACKEND_URL} — start it (and/or pass BACKEND_URL=…) and retry` };
  }
}

function page(ref, err) {
  const o = orders.get(ref);
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>GoKwik Mock Checkout</title><style>
body{font-family:system-ui,sans-serif;background:#103B2F;color:#F7F2E7;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0}
.card{background:#fff;color:#111;border-radius:16px;padding:32px;max-width:420px;width:92%;box-shadow:0 10px 40px rgba(0,0,0,.3)}
h1{font-size:20px;margin:0 0 4px}p{color:#555;font-size:14px;margin:4px 0 20px}
.btn{display:block;width:100%;padding:14px;border-radius:10px;border:0;font-size:15px;font-weight:600;margin-bottom:10px;cursor:pointer;text-decoration:none;text-align:center;box-sizing:border-box}
.pay{background:#103B2F;color:#fff}.fail{background:#fee2e2;color:#991b1b}
.row{display:flex;justify-content:space-between;font-size:14px;padding:6px 0;color:#333}
.err{background:#fef2f2;color:#b91c1c;border-radius:8px;padding:10px;font-size:13px;margin-bottom:14px}
</style></head><body><div class="card">
<h1>🧪 GoKwik Mock Checkout</h1>
<p>Local test mode — no real payment is taken. This page replaces GoKwik's hosted checkout.</p>
${err ? `<div class="err">${err}</div>` : ''}
<div class="row"><span>Order</span><b>${ref}</b></div>
<div class="row"><span>Amount</span><b>₹${o ? Number(o.amount).toLocaleString('en-IN') : '?'} ${o?.currency || ''}</b></div>
<div class="row"><span>Customer</span><b>${o?.customer?.first_name || ''}</b></div>
<a class="btn pay" href="/pay/${ref}/confirm">✅ Pay now (send SUCCESS webhook)</a>
<a class="btn fail" href="/pay/${ref}/fail">❌ Simulate payment failure (FAILED webhook)</a>
</div></body></html>`;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  // 1) Backend session-creation call (from gokwik.service.js → GOKWIK_SESSION_URL)
  if (req.method === 'POST' && url.pathname === '/session') {
    let raw = '';
    for await (const c of req) raw += c;
    let payload = {};
    try { payload = JSON.parse(raw); } catch { /* fallthrough */ }
    const ref = payload.merchant_order_id || 'mock-order';
    orders.set(ref, payload);
    log(`session created for ${ref} · ₹${payload.amount} · ${payload.line_items?.length || 0} items`);
    const body = JSON.stringify({
      session: {
        session_id: `mock-${crypto.randomUUID().slice(0, 8)}`,
        checkout_url: `http://localhost:${PORT}/pay/${encodeURIComponent(ref)}`,
        redirect_url: `http://localhost:${PORT}/pay/${encodeURIComponent(ref)}`,
      },
    });
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(body);
  }

  // 2) Fake hosted checkout page
  let m = url.pathname.match(/^\/pay\/([^/]+)$/);
  if (m) {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end(page(decodeURIComponent(m[1])));
  }

  // 3) Pay / fail — send the signed webhook, then bounce to the storefront success page
  m = url.pathname.match(/^\/pay\/([^/]+)\/(confirm|fail)$/);
  if (m) {
    const ref = decodeURIComponent(m[1]);
    const o = orders.get(ref);
    if (!o) {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      return res.end(page(ref, 'Unknown order — the mock was restarted after the session was created. Retry the checkout.'));
    }
    const success = m[2] === 'confirm';
    const result = await sendWebhook({
      internal_order_id: o.order_id,
      merchant_order_id: ref,
      amount: Number(o.amount),
      currency: o.currency || 'INR',
      status: success ? 'SUCCESS' : 'FAILED',
      payment_id: `mock-pay-${crypto.randomUUID().slice(0, 8)}`,
    });
    if (result.status === 0) {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      return res.end(page(ref, `Webhook could not reach the backend: ${result.text}`));
    }
    const qs = new URLSearchParams({
      orderId: o.order_id,
      orderNumber: ref,
      ...(success ? {} : { pending: '1' }),
    });
    res.writeHead(302, { Location: `${FRONTEND_URL}/checkout/success?${qs}` });
    return res.end();
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('not found');
});

server.listen(PORT, () => {
  console.log(`
🧪 GOKWIK LOCAL MOCK — development only
────────────────────────────────────────
Put this in backend/.env, then RESTART the backend:

  GOKWIK_APP_ID=local-test
  GOKWIK_APP_SECRET=local-test-secret
  GOKWIK_ENV=sandbox
  GOKWIK_SESSION_URL=http://localhost:${PORT}/session
  GOKWIK_WEBHOOK_SECRET=${SECRET}

Webhook target: ${BACKEND_URL}/api/v1/payments/gokwik/webhook
Signature header: ${SIG_HEADER}

Flow: checkout → this mock's fake GoKwik page → "Pay now" →
      signed webhook → order CONFIRMED (verify in Admin → Orders)
`);
});
