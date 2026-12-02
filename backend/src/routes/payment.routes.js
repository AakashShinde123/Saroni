const express = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const { AppError } = require('../middleware/errorHandler');
const razorpayService = require('../services/razorpay.service');
const eazebuzzService = require('../services/eazebuzz.service');
const router = express.Router();

// Razorpay - Create order (disabled)
router.post('/razorpay/create-order', authenticate, async (req, res, next) => {
  if (!razorpayService.isConfigured) {
    return res.status(503).json({ success: false, error: 'Razorpay payment service is disabled' });
  }
  try {
    const { orderId } = req.body;
    const order = await req.prisma.order.findFirst({ where: { id: orderId, userId: req.userId, paymentStatus: { in: ['PENDING', 'PROCESSING'] } } });
    if (!order) throw new AppError('Order not found', 404);

    const result = await razorpayService.createOrder(parseFloat(order.total), 'INR', order.orderNumber, { orderId: order.id });
    await req.prisma.order.update({ where: { id: order.id }, data: { paymentGateway: 'razorpay', paymentData: { razorpayOrderId: result.orderId } } });

    res.json({ success: true, ...result });
  } catch (error) { next(error); }
});

// Razorpay - Verify payment (disabled)
router.post('/razorpay/verify', authenticate, async (req, res, next) => {
  if (!razorpayService.isConfigured) {
    return res.status(503).json({ success: false, error: 'Razorpay payment service is disabled' });
  }
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;
    // The payment must belong to the caller AND the gateway order id must be the
    // one this backend created for that order — otherwise a valid signature for a
    // different (small) payment could confirm someone else's order.
    const order = await req.prisma.order.findFirst({ where: { id: orderId, userId: req.userId } });
    if (!order) throw new AppError('Order not found', 404);
    const storedGatewayOrderId = order.paymentData?.razorpayOrderId || order.paymentData?.razorpay_order_id;
    if (!storedGatewayOrderId || storedGatewayOrderId !== razorpay_order_id) {
      throw new AppError('Payment does not belong to this order', 400);
    }
    const isValid = razorpayService.verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
    if (!isValid) throw new AppError('Invalid signature', 400);

    // Idempotency: a completed order is not re-processed.
    if (order.paymentStatus === 'COMPLETED') {
      return res.json({ success: true, message: 'Payment already verified' });
    }

    await req.prisma.order.update({
      where: { id: orderId },
      data: { paymentStatus: 'COMPLETED', paymentId: razorpay_payment_id, status: 'CONFIRMED', paymentData: { razorpay_order_id, razorpay_payment_id }, statusHistory: { create: { status: 'CONFIRMED', note: 'Payment received' } } },
    });

    res.json({ success: true, message: 'Payment verified' });
  } catch (error) { next(error); }
});

// Eazebuzz - Initiate
router.post('/eazebuzz/initiate', authenticate, async (req, res, next) => {
  try {
    const { orderId } = req.body;
    const order = await req.prisma.order.findFirst({ where: { id: orderId, userId: req.userId }, include: { user: true } });
    if (!order) throw new AppError('Order not found', 404);

    const result = await eazebuzzService.initiatePayment({ amount: order.total, orderId: order.id }, { firstName: order.user.firstName || 'Customer', email: order.user.email || 'customer@welnaceuticals.in', phone: order.user.phone || '9999999999' });
    await req.prisma.order.update({ where: { id: order.id }, data: { paymentGateway: 'eazebuzz', paymentData: { txnid: result.txnid } } });

    res.json({ success: true, ...result });
  } catch (error) { next(error); }
});

// Eazebuzz - Callback
router.post('/eazebuzz/callback', async (req, res, next) => {
  try {
    const result = eazebuzzService.processResponse(req.body);
    if (result.success && result.orderId) {
      // Idempotency: never re-confirm an already completed order (providers retry callbacks).
      const order = await req.prisma.order.findUnique({ where: { id: result.orderId } });
      if (order && order.paymentStatus !== 'COMPLETED') {
        await req.prisma.order.update({ where: { id: result.orderId }, data: { paymentStatus: 'COMPLETED', paymentId: result.paymentId, status: 'CONFIRMED', statusHistory: { create: { status: 'CONFIRMED', note: 'Eazebuzz payment' } } } });
      }
    }
    res.redirect(`${process.env.FRONTEND_URL}/orders/${result.orderId}?status=${result.success ? 'success' : 'failed'}`);
  } catch (error) { res.redirect(`${process.env.FRONTEND_URL}/checkout?error=payment_failed`); }
});

// Eazebuzz - Browser redirects (surl/furl configured by eazebuzz.service.js).
// Easebuzz redirects the customer's browser here after payment; the authoritative
// result still arrives on POST /eazebuzz/callback (server-to-server).
router.get('/eazebuzz/success', async (req, res) => {
  res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/orders?status=success`);
});
router.get('/eazebuzz/failure', async (req, res) => {
  res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/checkout?error=payment_failed`);
});

module.exports = router;
