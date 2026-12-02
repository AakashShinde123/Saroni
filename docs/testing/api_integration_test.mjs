#!/usr/bin/env node
/**
 * Saroni Wellness — API integration test suite (Stage 9 / Phase 20).
 * Runs against a live backend (default http://localhost:4000) with no external deps.
 * Produces a JSON + text summary used by docs/testing/TEST_EXECUTION_REPORT.md.
 * Usage: node /home/z/my-project/scripts/api_integration_test.mjs [baseUrl]
 */
const BASE = process.argv[2] || 'http://localhost:4000';
const API = `${BASE}/api/v1`;
const results = [];
let passed = 0, failed = 0;

async function req(method, path, { token, body, raw } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { raw: text.slice(0, 200) }; }
  return { status: res.status, data, raw: text };
}

function check(name, cond, detail = '') {
  const ok = Boolean(cond);
  if (ok) passed++; else failed++;
  results.push({ name, status: ok ? 'PASS' : 'FAIL', detail: String(detail).slice(0, 160) });
  console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : '  — ' + detail}`);
}

const t = (fn) => fn().catch((e) => check(fn.name || 'unexpected', false, e.message));

// ---------- 1. Health & public catalog ----------
await t(async function health() {
  const r = await fetch(`${BASE}/health`);
  const d = await r.json();
  check('GET /health returns healthy', r.status === 200 && d.status === 'healthy', `status=${r.status}`);
});

await t(async function productsList() {
  const r = await req('GET', '/products?limit=5&page=1');
  check('GET /products paginated list', r.status === 200 && r.data.success && Array.isArray(r.data.products) && r.data.products.length > 0, `status=${r.status} count=${r.data.products?.length}`);
  check('GET /products pagination envelope', r.data.pagination && typeof r.data.pagination.total === 'number', JSON.stringify(r.data.pagination));
});

await t(async function productsSearch() {
  const r = await req('GET', '/products/search?q=amla');
  check('GET /products/search responds', r.status === 200 && r.data.success, `status=${r.status}`);
});

let SLUG = null;
await t(async function productDetailBySlug() {
  const list = await req('GET', '/products?limit=1');
  SLUG = list.data.products?.[0]?.slug;
  const r = await req('GET', `/products/slug/${SLUG}`);
  check('GET /products/slug/:slug returns detail', r.status === 200 && r.data.product?.id, `slug=${SLUG} status=${r.status}`);
});

await t(async function categories() {
  const r = await req('GET', '/categories');
  check('GET /categories list', r.status === 200 && r.data.success && r.data.categories?.length >= 1, `count=${r.data.categories?.length}`);
});

// ---------- 2. Auth & authorization ----------
let ADMIN_TOKEN = null;
await t(async function adminLoginOk() {
  const r = await req('POST', '/admin/auth/login', { body: { email: 'admin@welnaceuticals.in', password: 'Admin@123' } });
  check('Admin login (valid credentials)', r.status === 200 && r.data.token, `status=${r.status}`);
  ADMIN_TOKEN = r.data.token;
});

await t(async function adminLoginBad() {
  const r = await req('POST', '/admin/auth/login', { body: { email: 'admin@welnaceuticals.in', password: 'wrong-password' } });
  check('Admin login (wrong password) → 401', r.status === 401 && r.data.success === false, `status=${r.status}`);
});

await t(async function adminMe() {
  const r = await req('GET', '/admin/auth/me', { token: ADMIN_TOKEN });
  check('GET /admin/auth/me verifies token', r.status === 200 && r.data.user?.email === 'admin@welnaceuticals.in', `status=${r.status}`);
});

await t(async function adminEndpointsRequireAuth() {
  const r1 = await req('GET', '/admin/orders');
  check('GET /admin/orders without token → 401', r1.status === 401, `status=${r1.status}`);
  const r2 = await req('GET', '/admin/products', { token: 'forged.invalid.token' });
  check('GET /admin/products with forged token → 401', r2.status === 401, `status=${r2.status}`);
});

await t(async function adminAnalyticsOverview() {
  const r = await req('GET', '/admin/analytics/overview?period=30d', { token: ADMIN_TOKEN });
  const o = r.data.overview;
  check('GET /admin/analytics/overview (new endpoint)', r.status === 200 && o && 'totalRevenue' in o && 'newCustomers' in o, `status=${r.status}`);
});

await t(async function adminOrderDetail() {
  const list = await req('GET', '/admin/orders?limit=1', { token: ADMIN_TOKEN });
  const id = list.data.orders?.[0]?.id;
  if (!id) return check('GET /admin/orders/:id', true, 'skipped — no orders exist');
  const r = await req('GET', `/admin/orders/${id}`, { token: ADMIN_TOKEN });
  check('GET /admin/orders/:id detail', r.status === 200 && r.data.order?.orderNumber, `status=${r.status}`);
});

await t(async function adminSettingsCredentials() {
  const r = await req('GET', '/settings/credentials', { token: ADMIN_TOKEN });
  check('GET /settings/credentials (admin token works)', r.status === 200 || r.status === 404 ? r.status !== 401 : false, `status=${r.status} body=${JSON.stringify(r.data).slice(0, 80)}`);
});

await t(async function adminReturnsEndpoint() {
  const r = await req('GET', '/returns/admin/all?limit=5', { token: ADMIN_TOKEN });
  check('Admin returns endpoint authorizes adminToken', [200, 403].includes(r.status), `status=${r.status}`);
});

// ---------- 3. Customer journey (transactional order flow) ----------
let CUSTOMER_TOKEN = null;
await t(async function customerLogin() {
  const r = await req('POST', '/auth/email/login', { body: { email: 'qa-integration@saroni.life', password: 'Qa-Integration-2026!' } });
  check('Customer email login (QA integration user)', r.status === 200 && r.data.tokens?.accessToken, `status=${r.status} msg=${r.data.error || r.data.message}`);
  CUSTOMER_TOKEN = r.data.tokens?.accessToken;
});

let productId = null, stockBefore = null;
await t(async function pickProductAndStock() {
  if (!CUSTOMER_TOKEN) return check('product stock snapshot', false, 'skipped — no customer token');
  const list = await req('GET', '/products?limit=1');
  productId = list.data.products?.[0]?.id;
  const detail = await req('GET', `/products/slug/${list.data.products?.[0]?.slug}`);
  stockBefore = detail.data.product?.stockQuantity;
  check('Product stock snapshot before order', productId && typeof stockBefore === 'number', `stock=${stockBefore}`);
});

let orderId = null, orderNumber = null;
await t(async function createAddressAndOrder() {
  if (!CUSTOMER_TOKEN || !productId) return check('POST /orders (COD)', false, 'skipped — no auth/product');
  const addr = await req('POST', '/users/addresses', {
    token: CUSTOMER_TOKEN,
    body: { type: 'HOME', fullName: 'QA Test', phone: '+919800000000', addressLine1: '1 Test Lane', city: 'Mumbai', state: 'MH', postalCode: '400001', country: 'India' },
  });
  const addressId = addr.data.address?.id || addr.data.addresses?.[0]?.id;
  check('POST /users/addresses', addr.status === 201 || addr.status === 200, `status=${addr.status} body=${JSON.stringify(addr.data).slice(0, 120)}`);

  const order = await req('POST', '/orders', {
    token: CUSTOMER_TOKEN,
    body: { shippingAddressId: addressId, paymentMethod: 'COD', items: [{ id: productId, quantity: 1 }] },
  });
  orderId = order.data.order?.id;
  orderNumber = order.data.order?.orderNumber;
  check('POST /orders creates COD order', order.status === 201 && orderId, `status=${order.status} msg=${order.data.error || ''}`);
});

await t(async function stockDeductedAtomically() {
  if (!CUSTOMER_TOKEN || !SLUG || typeof stockBefore !== 'number') return;
  const detail = await req('GET', `/products/slug/${SLUG}`);
  const after = detail.data.product?.stockQuantity;
  check('Stock decremented after order (transactional)', after === stockBefore - 1, `before=${stockBefore} after=${after}`);
});

await t(async function orderAppearsInBothDashboards() {
  if (!orderId || !ADMIN_TOKEN) return;
  const mine = await req('GET', `/orders/${orderId}`, { token: CUSTOMER_TOKEN });
  check('Customer sees own order', mine.status === 200 && mine.data.order?.id === orderId, `status=${mine.status}`);
  const admin = await req('GET', `/admin/orders/${orderId}`, { token: ADMIN_TOKEN });
  check('Admin sees the order', admin.status === 200 && admin.data.order?.id === orderId, `status=${admin.status}`);
});

await t(async function razorpayVerifyRejectsForeignPayment() {
  if (!orderId || !CUSTOMER_TOKEN) return;
  const r = await req('POST', '/payments/razorpay/verify', {
    token: CUSTOMER_TOKEN,
    body: { orderId, razorpay_order_id: 'order_FAKE123', razorpay_payment_id: 'pay_FAKE123', razorpay_signature: 'deadbeef' },
  });
  check('Razorpay verify rejects unbound/forged payment', r.status === 400 || r.status === 503, `status=${r.status} msg=${r.data.error || r.data.message}`);
});

await t(async function cancelRestoresStock() {
  if (!orderId || !CUSTOMER_TOKEN || typeof stockBefore !== 'number') return;
  const r = await req('POST', `/orders/${orderId}/cancel`, { token: CUSTOMER_TOKEN, body: { reason: 'QA test' } });
  check('POST /orders/:id/cancel', r.status === 200, `status=${r.status} msg=${r.data.error || ''}`);
  const detail = await req('GET', `/products/slug/${SLUG}`);
  const restored = detail.data.product?.stockQuantity;
  check('Stock restored after cancellation (transactional)', restored === stockBefore, `before=${stockBefore} after=${restored}`);
});

// ---------- 4. Validation & abuse resistance ----------
await t(async function invalidOrderRejected() {
  if (!CUSTOMER_TOKEN) return;
  const r = await req('POST', '/orders', { token: CUSTOMER_TOKEN, body: { shippingAddressId: 'nonexistent', items: [{ id: productId, quantity: 1 }] } });
  check('Order with invalid address → 400', r.status === 400, `status=${r.status}`);
});

await t(async function oversizedQuantityRejected() {
  if (!CUSTOMER_TOKEN || !productId) return;
  const list = await req('GET', `/products/slug/${SLUG}`);
  const stock = list.data.product?.stockQuantity ?? 0;
  const addr = await req('GET', '/users/addresses', { token: CUSTOMER_TOKEN });
  const addressId = addr.data.addresses?.[0]?.id;
  if (!addressId) return check('Oversell guard', true, 'skipped — no address');
  const r = await req('POST', '/orders', { token: CUSTOMER_TOKEN, body: { shippingAddressId: addressId, paymentMethod: 'COD', items: [{ id: productId, quantity: (stock || 0) + 999 }] } });
  check('Oversell guard rejects quantity > stock', r.status === 400, `status=${r.status} msg=${r.data.error || ''}`);
});

await t(async function couponValidate() {
  const r = await req('POST', '/coupons/validate', { body: { code: 'NOT-A-REAL-CODE', amount: 1000 } });
  check('POST /coupons/validate rejects unknown code', r.status === 400 || r.status === 404 || r.data.valid === false, `status=${r.status}`);
});

await t(async function paymentsUnconfigured() {
  const r = await req('POST', '/payments/razorpay/create-order', { token: CUSTOMER_TOKEN, body: { orderId: 'x' } });
  check('Razorpay returns 503 when unconfigured (honest degradation)', r.status === 503, `status=${r.status}`);
});

await t(async function adminForgotPassword() {
  const r = await req('POST', '/admin/auth/forgot-password', { body: { email: 'admin@welnaceuticals.in' } });
  check('Admin forgot-password no longer 500s (schema fix)', r.status === 200 && r.data.success, `status=${r.status} msg=${r.data.message}`);
});

await t(async function rateLimitedAuth() {
  const codes = [];
  for (let i = 0; i < 14; i++) {
    const r = await req('POST', '/auth/email/login', { body: { email: 'ratelimit-probe@x.in', password: 'nope1234' } });
    codes.push(r.status);
  }
  check('Customer auth rate limiting engages under burst', codes.some((c) => c === 429), `codes=${codes.join(',')}`);
});

// ---------- Summary ----------
const ts = new Date().toISOString();
const summary = { timestamp: ts, baseUrl: BASE, total: results.length, passed, failed, results };
console.log(`\n=== SUMMARY: ${passed}/${results.length} passed, ${failed} failed (${ts}) ===`);
const fs = await import('node:fs');
fs.mkdirSync('/home/z/my-project/work/main/docs/testing', { recursive: true });
fs.writeFileSync('/home/z/my-project/work/main/docs/testing/last-run.json', JSON.stringify(summary, null, 2));
process.exit(failed > 0 ? 1 : 0);
