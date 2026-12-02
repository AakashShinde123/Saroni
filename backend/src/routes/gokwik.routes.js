/**
 * GoKwik payment routes (spec PART 11) — primary checkout & payment.
 * Honest degradation: 503 until merchant contract credentials are configured.
 * The internal order is the single authority; the frontend success callback is
 * never trusted — confirmation happens only via the verified webhook.
 */
const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/errorHandler');
const gokwik = require('../services/gokwik.service');

const router = express.Router();

// Create (or reuse) an internal order and open a GoKwik checkout session for it
router.post('/session', authenticate, async (req, res, next) => {
  if (!gokwik.isConfigured) {
    return res.status(503).json({ success: false, error: 'GoKwik checkout is not configured yet', code: 'GOKWIK_NOT_CONFIGURED' });
  }
  try {
    const { orderId } = req.body;
    const order = await req.prisma.order.findFirst({
      where: { id: orderId, userId: req.userId },
      include: { items: true, user: { select: { firstName: true, email: true, phone: true } } },
    });
    if (!order) throw new AppError('Order not found', 404);
    if (order.paymentStatus === 'COMPLETED') throw new AppError('Order is already paid', 400);

    const session = await gokwik.createCheckoutSession(req.prisma, order, order.user);
    res.json({ success: true, session, orderId: order.id, orderNumber: order.orderNumber });
  } catch (error) {
    if (error.message?.startsWith('GOKWIK_NOT_CONFIGURED')) return next(new AppError('GoKwik is not configured', 503));
    if (error.message?.startsWith('GOKWIK_SESSION_URL')) return next(new AppError('GoKwik session endpoint missing in configuration', 503));
    next(error);
  }
});

// GoKwik payment webhook — the ONLY authority for confirming payment.
// Signature-verified (HMAC-SHA256 over raw body), idempotent, amount-checked.
// NOTE: global express.json already parsed the body; raw bytes were captured in req.rawBody
// via the `verify` callback in server.js — signatures are computed over the raw bytes.
router.post('/webhook', async (req, res) => {
  const event = req.body && typeof req.body === 'object' ? req.body : null;
  if (!event) return res.status(400).json({ success: false, error: 'Invalid payload' });

  const verified = gokwik.verifyWebhookSignature(req.rawBody || Buffer.from(JSON.stringify(req.body)), req.headers);
  if (!verified) return res.status(401).json({ success: false, error: 'Invalid signature' });

  try {
    const merchantOrderId = event.order_id || event.merchant_order_id || event.txnid;
    const orderId = event.internal_order_id || null;
    const order = await req.prisma.order.findFirst({
      where: orderId ? { id: orderId } : { orderNumber: merchantOrderId },
    });
    if (!order) return res.json({ success: true, message: 'No matching order' });
    if (order.paymentGateway !== 'gokwik') return res.json({ success: true, message: 'Order not on GoKwik gateway' });

    // Idempotency + amount + currency verification
    if (order.paymentStatus === 'COMPLETED') return res.json({ success: true, message: 'Already processed' });
    if (event.status && String(event.status).toUpperCase() !== 'SUCCESS') {
      await req.prisma.orderStatusHistory.create({ data: { orderId: order.id, status: order.status, note: `GoKwik payment ${event.status}` } }).catch(() => {});
      return res.json({ success: true, message: `Payment not successful (${event.status}) — order left unconfirmed` });
    }
    if (event.amount != null && Math.abs(Number(event.amount) - Number(order.total)) > 0.5) {
      return res.status(400).json({ success: false, error: 'Amount mismatch' });
    }
    if (event.currency && event.currency !== 'INR') {
      return res.status(400).json({ success: false, error: 'Currency mismatch' });
    }

    await req.prisma.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: 'COMPLETED', status: 'CONFIRMED',
        paymentId: event.payment_id || event.txnid || null,
        paymentData: { gokwik: event },
        statusHistory: { create: { status: 'CONFIRMED', note: 'Payment received via GoKwik (webhook-verified)' } },
      },
    });
    res.json({ success: true, status: 'CONFIRMED' });
  } catch (error) {
    res.json({ success: false }); // never leak internals to provider
  }
});

module.exports = router;
