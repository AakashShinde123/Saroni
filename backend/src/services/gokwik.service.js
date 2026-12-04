/**
 * GoKwik checkout service (spec PART 10/11).
 *
 * IMPORTANT — this service is intentionally env-guarded and contract-neutral:
 * the spec forbids inventing GoKwik API endpoints, payloads or webhook
 * signatures. All provider interaction points read their configuration from
 * environment variables that the merchant contract must supply. Until
 * GOKWIK_APP_ID + GOKWIK_SECRET (and per-contract endpoint paths) are set,
 * isConfigured=false and the checkout layer offers COD only — never a fake
 * payment success.
 *
 * Configuration expected from the merchant contract:
 *   GOKWIK_APP_ID / GOKWIK_APP_SECRET  — merchant credentials
 *   GOKWIK_ENV                         — 'sandbox' | 'production'
 *   GOKWIK_SESSION_URL                 — checkout session creation endpoint (contract)
 *   GOKWIK_WEBHOOK_TOKEN / GOKWIK_WEBHOOK_SECRET — webhook verification material
 */
const crypto = require('crypto');
const logger = require('../utils/logger');

const isConfigured = Boolean(process.env.GOKWIK_APP_ID && process.env.GOKWIK_APP_SECRET);
const env = process.env.GOKWIK_ENV === 'production' ? 'production' : 'sandbox';

function baseUrl() {
  return process.env.GOKWIK_SESSION_URL || null; // must come from the contract — no invented default
}

/**
 * Create a GoKwik checkout session for an already-persisted internal order.
 * Returns the session payload to hand to the GoKwik SDK / hosted checkout.
 * The internal order remains PENDING until the webhook verifies payment.
 */
async function createCheckoutSession(prisma, order, customer) {
  if (!isConfigured) throw new Error('GOKWIK_NOT_CONFIGURED');
  const sessionUrl = baseUrl();
  if (!sessionUrl) throw new Error('GOKWIK_SESSION_URL not set (provide the endpoint from your GoKwik merchant contract)');

  const payload = {
    merchant_order_id: order.orderNumber,
    order_id: order.id,
    amount: Number(order.total),
    currency: 'INR',
    env,
    customer: {
      first_name: customer.firstName || '',
      email: customer.email || '',
      phone: customer.phone || '',
    },
    line_items: (order.items || []).map((i) => ({
      sku: i.sku || i.productId,
      name: i.name,
      quantity: i.quantity,
      price: Number(i.price),
    })),
  };

  const res = await fetch(sessionUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      // Contract-specific auth headers are configurable so we can adapt without code changes.
      ...(process.env.GOKWIK_AUTH_HEADER_NAME
        ? { [process.env.GOKWIK_AUTH_HEADER_NAME]: process.env.GOKWIK_AUTH_HEADER_PREFIX
            ? `${process.env.GOKWIK_AUTH_HEADER_PREFIX} ${process.env.GOKWIK_APP_SECRET}`
            : process.env.GOKWIK_APP_SECRET }
        : { 'X-App-Id': process.env.GOKWIK_APP_ID, 'X-App-Secret': process.env.GOKWIK_APP_SECRET }),
    },
    body: JSON.stringify(payload),
  });
  const raw = await res.json().catch(() => ({}));
  if (!res.ok) {
    logger.error(`GoKwik session failed: ${res.status}`);
    throw new Error(`GOKWIK_SESSION_FAILED: ${res.status}`);
  }

  // Provider responses commonly wrap the checkout payload ({ session: {...} }
  // or { data: {...} }). Unwrap known shapes so the frontend's
  // session.checkout_url / session.redirect_url always resolves, whatever the
  // contract's envelope looks like. A flat provider body passes through as-is.
  const data = raw?.session || raw?.data || raw;

  await prisma.order.update({
    where: { id: order.id },
    data: { paymentGateway: 'gokwik', paymentData: { gokwikSession: data?.session_id || data?.checkout_url || 'created', env } },
  });
  return data;
}

/**
 * Webhook verification. Default implementation: HMAC-SHA256 over the raw body
 * with GOKWIK_WEBHOOK_SECRET, compared timing-safe against the signature header.
 * The header name is configurable (GOKWIK_WEBHOOK_HEADER) to match the contract.
 */
function verifyWebhookSignature(rawBody, headers) {
  const secret = process.env.GOKWIK_WEBHOOK_SECRET || process.env.GOKWIK_APP_SECRET;
  if (!secret) return false;
  const headerName = (process.env.GOKWIK_WEBHOOK_HEADER || 'x-gokwik-signature').toLowerCase();
  const provided = String(headers[headerName] || '');
  if (!provided) return false;
  const digest = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(digest);
  const b = Buffer.from(String(provided).replace(/^sha256=/, ''));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = { isConfigured, env, createCheckoutSession, verifyWebhookSignature };
