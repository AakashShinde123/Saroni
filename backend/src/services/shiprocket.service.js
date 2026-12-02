/**
 * Shiprocket delivery platform service (spec PART 12).
 * Uses Shiprocket's public documented v1 API. Every capability is env-guarded:
 * SHIPROCKET_EMAIL / SHIPROCKET_PASSWORD must be set, otherwise the service
 * reports isConfigured=false and endpoints degrade honestly with 503s.
 * Webhook authenticity is verified with SHIPROCKET_WEBHOOK_TOKEN.
 */
const logger = require('../utils/logger');

const BASE = process.env.SHIPROCKET_API_BASE || 'https://apiv2.shiprocket.in/v1';

let cachedToken = null;
let tokenExpiresAt = 0;

const isConfigured = Boolean(process.env.SHIPROCKET_EMAIL && process.env.SHIPROCKET_PASSWORD);

async function authenticate() {
  if (!isConfigured) throw new Error('SHIPROCKET_NOT_CONFIGURED');
  if (cachedToken && Date.now() < tokenExpiresAt) return cachedToken;
  const res = await fetch(`${BASE}/external/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: process.env.SHIPROCKET_EMAIL, password: process.env.SHIPROCKET_PASSWORD }),
  });
  const data = await res.json();
  if (!res.ok || !data.token) throw new Error(`Shiprocket auth failed: ${res.status}`);
  cachedToken = data.token;
  tokenExpiresAt = Date.now() + 9 * 24 * 3600 * 1000; // tokens last 10 days; refresh early
  return cachedToken;
}

async function api(path, { method = 'GET', body } = {}) {
  const token = await authenticate();
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Shiprocket ${path} failed: ${res.status} ${JSON.stringify(data).slice(0, 200)}`);
  return data;
}

// GET /courier/serviceability — pincode serviceability + courier options + rates
async function serviceability({ pickupPincode, deliveryPincode, weight = 0.5, cod = 0 }) {
  const qs = new URLSearchParams({ pickup_postcode: String(pickupPincode), delivery_postcode: String(deliveryPincode), weight: String(weight), cod: String(cod) });
  return api(`/external/courier/serviceability?${qs}`);
}

// POST /external/orders/adhoc — create shipment order (returns Shiprocket order id)
async function createShipmentOrder(order, { pickupLocation = process.env.SHIPROCKET_PICKUP_LOCATION || 'Primary' } = {}) {
  const first = order.shippingAddress;
  if (!first) throw new Error('Order has no shipping address');
  const payload = {
    order_id: order.orderNumber,
    order_date: order.createdAt.toISOString().slice(0, 10),
    pickup_location: pickupLocation,
    billing_customer_name: first.fullName,
    billing_last_name: '',
    billing_address: first.addressLine1,
    billing_address_2: first.addressLine2 || '',
    billing_city: first.city,
    billing_pincode: first.postalCode,
    billing_state: first.state,
    billing_country: first.country || 'India',
    billing_email: order.user?.email || 'orders@saroni.life',
    billing_phone: first.phone || order.user?.phone || '9999999999',
    shipping_is_billing: true,
    order_items: (order.items || []).map((i) => ({ name: i.name, sku: i.sku || i.productId, units: i.quantity, selling_price: Number(i.price) })),
    payment_method: order.paymentMethod === 'COD' ? 'COD' : 'Prepaid',
    sub_total: Number(order.subtotal),
    length: 15, breadth: 12, height: 6, weight: 0.5,
  };
  return api('/external/orders/adhoc', { method: 'POST', body: payload });
}

// POST /external/courier/assign/awb — assign AWB (courier selection)
async function assignAWB({ shipmentId, courierId }) {
  const body = { shipment_id: String(shipmentId) };
  if (courierId) body.courier_id = String(courierId);
  return api('/external/courier/assign/awb', { method: 'POST', body });
}

// GET /external/courier/track/awb/{awb}
async function trackByAwb(awb) {
  return api(`/external/courier/track/awb/${encodeURIComponent(awb)}`);
}

// POST /external/orders/cancel — cancel shipment order
async function cancelShipmentOrder(providerOrderId) {
  return api('/external/orders/cancel', { method: 'POST', body: { id: String(providerOrderId) } });
}

// POST /external/orders/manifests — generate manifest for ready-to-ship
async function generateManifest({ shipmentId }) {
  return api('/external/manifests', { method: 'POST', body: { shipment_id: [String(shipmentId)] } });
}

// Webhook verification: Shiprocket signs webhooks with a shared token configured
// in the merchant dashboard. Header `x-api-key` must match SHIPROCKET_WEBHOOK_TOKEN.
function verifyWebhookToken(req) {
  const expected = process.env.SHIPROCKET_WEBHOOK_TOKEN;
  if (!expected) return false;
  const provided = req.get('x-api-key') || req.get('x-shiprocket-token') || '';
  if (provided.length !== expected.length) return false;
  return require('crypto').timingSafeEqual(Buffer.from(provided), Buffer.from(expected));
}

// Stage ranking so out-of-order webhook events never move a shipment backwards.
const STAGE_RANK = { CREATED: 0, PICKUP_SCHEDULED: 1, IN_TRANSIT: 2, OUT_FOR_DELIVERY: 3, DELIVERED: 4, CANCELLED: 5, RTO_INITIATED: 5, NDR: 3 };
const STAGE_MAP = {
  'SHIPMENT CREATED': 'CREATED', 'PICKUP SCHEDULED': 'PICKUP_SCHEDULED', 'PICKED UP': 'PICKUP_SCHEDULED',
  'IN TRANSIT': 'IN_TRANSIT', 'OUT FOR DELIVERY': 'OUT_FOR_DELIVERY', 'DELIVERED': 'DELIVERED',
  'CANCELLED': 'CANCELLED', 'RTO INITIATED': 'RTO_INITIATED', 'NDR': 'NDR',
};
function mapStage(rawStatus) {
  const s = String(rawStatus || '').toUpperCase().trim();
  for (const k of Object.keys(STAGE_MAP)) if (s.includes(k)) return STAGE_MAP[k];
  return 'IN_TRANSIT';
}

module.exports = {
  isConfigured,
  BASE,
  serviceability,
  createShipmentOrder,
  assignAWB,
  trackByAwb,
  cancelShipmentOrder,
  generateManifest,
  verifyWebhookToken,
  mapStage,
  STAGE_RANK,
};
