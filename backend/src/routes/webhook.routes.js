const express = require('express');
const razorpayService = require('../services/razorpay.service');
const logger = require('../utils/logger');
const router = express.Router();

// Razorpay webhook
router.post('/razorpay', express.raw({ type: 'application/json' }), async (req, res, next) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    if (!razorpayService.verifyWebhookSignature(req.body, signature)) {
      logger.warn('Invalid Razorpay webhook signature');
      return res.status(400).json({ success: false });
    }

    const event = JSON.parse(req.body);
    logger.info('Razorpay webhook:', event.event);

    if (event.event === 'payment.captured') {
      const { order_id, id: payment_id } = event.payload.payment.entity;
      const order = await req.prisma.order.findFirst({ where: { paymentData: { path: ['razorpayOrderId'], equals: order_id } } });
      if (order) {
        await req.prisma.order.update({
          where: { id: order.id },
          data: { paymentStatus: 'COMPLETED', paymentId: payment_id, status: 'CONFIRMED', statusHistory: { create: { status: 'CONFIRMED', note: 'Webhook: payment captured' } } },
        });
      }
    } else if (event.event === 'payment.failed') {
      const { order_id } = event.payload.payment.entity;
      const order = await req.prisma.order.findFirst({ where: { paymentData: { path: ['razorpayOrderId'], equals: order_id } } });
      if (order) await req.prisma.order.update({ where: { id: order.id }, data: { paymentStatus: 'FAILED' } });
    } else if (event.event === 'refund.created') {
      const { payment_id, amount } = event.payload.refund.entity;
      const order = await req.prisma.order.findFirst({ where: { paymentId: payment_id } });
      if (order) await req.prisma.order.update({ where: { id: order.id }, data: { paymentStatus: amount >= parseFloat(order.total) * 100 ? 'REFUNDED' : 'PARTIALLY_REFUNDED' } });
    }

    res.json({ success: true });
  } catch (error) {
    logger.error('Webhook error:', error.message);
    res.status(500).json({ success: false });
  }
});

// WATI webhook
router.post('/wati', async (req, res, next) => {
  try {
    logger.info('WATI webhook:', JSON.stringify(req.body));
    res.json({ success: true });
  } catch (error) {
    logger.error('WATI webhook error:', error.message);
    res.status(500).json({ success: false });
  }
});

module.exports = router;
