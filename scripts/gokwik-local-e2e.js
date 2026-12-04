/* GoKwik LOCAL end-to-end test — run: node scripts/gokwik-local-e2e.js
 * Requires: backend running with the mock env (see scripts/gokwik-local-mock.mjs banner)
 * and the mock on :4599. Seeds its own test user + order, then verifies the full
 * paid loop + webhook guards (idempotency, signature, FAILED handling, amount check). */
const path = require('path');
const { createRequire } = require('module');
const backendRequire = createRequire(path.join(process.cwd(), 'backend', 'package.json'));
const require2 = (m) => backendRequire(m);
const { config } = require2('dotenv');
config({ path: path.join(__dirname, '..', 'backend', '.env') });
const { PrismaClient } = require2('@prisma/client');
const jwt = require2('jsonwebtoken');
const http = require('http');
const API = 'http://localhost:4100/api/v1';
const prisma = new PrismaClient();
const out = (label, v) => console.log(label, JSON.stringify(v));

function post(url, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const u = new URL(url);
    const req = http.request({ hostname: u.hostname, port: u.port, path: u.pathname, method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data), ...headers } }, (res) => {
      let b = ''; res.on('data', (c) => (b += c)); res.on('end', () => resolve({ status: res.statusCode, body: b }));
    });
    req.on('error', reject); req.write(data); req.end();
  });
}
function get(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => { let b = ''; res.on('data', (c) => (b += c)); res.on('end', () => resolve({ status: res.statusCode, body: b, location: res.headers.location })); }).on('error', reject);
  });
}

(async () => {
  // 1. seed test user + order (order-first is the checkout architecture)
  const email = `gokwik-local-${Date.now()}@test.local`;
  const product = await prisma.product.findFirst({ orderBy: { createdAt: 'asc' } });
  if (!product) { console.error('No products in DB — run ebnl-products.seed.js first'); process.exit(1); }
  const user = await prisma.user.create({ data: { email, firstName: 'Local', lastName: 'Tester', phone: `9${Date.now()}`.slice(0, 12), role: 'CUSTOMER', passwordHash: 'x' } });
  const order = await prisma.order.create({
    data: {
      orderNumber: `WELLOCAL${Date.now()}`, userId: user.id,
      status: 'PENDING', paymentStatus: 'PENDING',
      subtotal: 999, discount: 0, shippingCharge: 0, tax: 0, total: 999, currency: 'INR',
      items: { create: [{ productId: product.id, name: product.name, sku: product.sku || product.id, price: 999, quantity: 1, total: 999 }] },
    },
  });
  out('1) seeded order:', { id: order.id, orderNumber: order.orderNumber, total: String(order.total) });

  // 2. mint a user JWT the way auth.middleware expects
  const token = jwt.sign({ userId: user.id, role: user.role, email: user.email }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' });

  // 3. create the GoKwik session (backend → mock GOKWIK_SESSION_URL)
  const s = await post(`${API}/payments/gokwik/session`, { orderId: order.id }, { Authorization: `Bearer ${token}` });
  const session = JSON.parse(s.body);
  out('3) session:', s.status, session.session?.checkout_url);
  if (s.status !== 200 || !session.session?.checkout_url) { console.log('SESSION FAILED'); process.exit(1); }

  // 4. "pay" on the mock page → mock sends the signed webhook
  const pay = await get(session.session.checkout_url + '/confirm');
  out('4) pay page redirect:', pay.status, '→', pay.location);

  // 5. verify the order is now CONFIRMED + COMPLETED (webhook is the authority)
  await new Promise((r) => setTimeout(r, 800));
  const after = await prisma.order.findUnique({ where: { id: order.id } });
  out('5) order after pay:', { status: after.status, paymentStatus: after.paymentStatus, gateway: after.paymentGateway, paymentId: after.paymentId });

  // 6. replay the same webhook → must be idempotent (happens via mock? do it manually)
  const crypto = require('crypto');
  const body = JSON.stringify({ internal_order_id: order.id, merchant_order_id: order.orderNumber, amount: 999, currency: 'INR', status: 'SUCCESS', payment_id: 'replay-1' });
  const sig = crypto.createHmac('sha256', process.env.GOKWIK_WEBHOOK_SECRET || 'local-test-secret').update(body).digest('hex');
  const replay = await post(`${API}/payments/gokwik/webhook`, JSON.parse(body), { 'x-gokwik-signature': sig });
  out('6) webhook replay:', replay.status, replay.body);

  // 7. tampered signature → 401
  const bad = await post(`${API}/payments/gokwik/webhook`, JSON.parse(body), { 'x-gokwik-signature': 'deadbeef' });
  out('7) bad signature:', bad.status, bad.body);

  // 8. FAILED status → order must stay unconfirmed (second seeded order).
  //    The webhook only processes orders stamped `paymentGateway: 'gokwik'`,
  //    which happens during session creation — so run order2 through a session first.
  const order2 = await prisma.order.create({
    data: {
      orderNumber: `WELLOCALF${Date.now()}`, userId: user.id,
      status: 'PENDING', paymentStatus: 'PENDING',
      subtotal: 199, discount: 0, shippingCharge: 0, tax: 0, total: 199, currency: 'INR',
      items: { create: [{ productId: product.id, name: product.name, sku: product.sku || product.id, price: 199, quantity: 1, total: 199 }] },
    },
  });
  const s2 = await post(`${API}/payments/gokwik/session`, { orderId: order2.id }, { Authorization: `Bearer ${token}` });
  console.log('8a) order2 session:', s2.status);
  const fb = JSON.stringify({ internal_order_id: order2.id, merchant_order_id: order2.orderNumber, amount: 199, currency: 'INR', status: 'FAILED', payment_id: 'fail-1' });
  const fsig = crypto.createHmac('sha256', process.env.GOKWIK_WEBHOOK_SECRET || 'local-test-secret').update(fb).digest('hex');
  const failRes = await post(`${API}/payments/gokwik/webhook`, JSON.parse(fb), { 'x-gokwik-signature': fsig });
  const after2 = await prisma.order.findUnique({ where: { id: order2.id } });
  out('8) FAILED webhook:', failRes.body, '→ order still', { status: after2.status, paymentStatus: after2.paymentStatus });

  // 9. amount mismatch → 400
  const mb = JSON.stringify({ internal_order_id: order2.id, merchant_order_id: order2.orderNumber, amount: 5000, currency: 'INR', status: 'SUCCESS', payment_id: 'mismatch-1' });
  const msig = crypto.createHmac('sha256', process.env.GOKWIK_WEBHOOK_SECRET || 'local-test-secret').update(mb).digest('hex');
  const mm = await post(`${API}/payments/gokwik/webhook`, JSON.parse(mb), { 'x-gokwik-signature': msig });
  out('9) amount mismatch:', mm.status, mm.body);

  const pass = after.paymentStatus === 'COMPLETED' && after.status === 'CONFIRMED' && replay.status === 200 && bad.status === 401 && after2.paymentStatus === 'PENDING' && mm.status === 400;
  console.log(pass ? '✅ ALL LOCAL GOKWIK TESTS PASSED' : '❌ SOME CHECKS FAILED');
  process.exit(pass ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
