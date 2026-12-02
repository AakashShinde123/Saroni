const Razorpay = require('razorpay');
const crypto = require('crypto');
const logger = require('../utils/logger');

class RazorpayService {
  constructor() {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    
    const hasValidKeys = keyId && keySecret && 
      !keyId.includes('REPLACE') && 
      !keySecret.includes('REPLACE') &&
      keyId.startsWith('rzp_');
    
    if (hasValidKeys) {
      this.razorpay = new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      });
      this.webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
      this.isConfigured = true;
      logger.info('✅ Razorpay payment service initialized');
    } else {
      this.razorpay = null;
      this.isConfigured = false;
      // Razorpay retired from the active payment flow (GoKwik is primary). Silent isolation:
      logger.info('Razorpay module present but inactive — GoKwik is the active checkout provider.');
    }
  }

  _checkConfigured() {
    if (!this.isConfigured) {
      throw new Error('Payment service not configured');
    }
  }

  async createOrder(amount, currency = 'INR', receipt = null, notes = {}) {
    this._checkConfigured();
    try {
      const order = await this.razorpay.orders.create({
        amount: Math.round(amount * 100),
        currency,
        receipt: receipt || `order_${Date.now()}`,
        notes,
      });
      logger.info('Razorpay order created', { orderId: order.id });
      return { success: true, orderId: order.id, amount: order.amount, currency: order.currency, keyId: process.env.RAZORPAY_KEY_ID };
    } catch (error) {
      logger.error('Razorpay error:', error.message);
      throw new Error('Payment order creation failed');
    }
  }

  verifyPaymentSignature(orderId, paymentId, signature) {
    this._checkConfigured();
    const body = `${orderId}|${paymentId}`;
    const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(body).digest('hex');
    return expected === signature;
  }

  async getPayment(paymentId) {
    this._checkConfigured();
    return this.razorpay.payments.fetch(paymentId);
  }

  async refundPayment(paymentId, amount = null, notes = {}) {
    this._checkConfigured();
    try {
      const refund = await this.razorpay.payments.refund(paymentId, amount ? { amount: Math.round(amount * 100), notes } : { notes });
      logger.info('Refund processed', { refundId: refund.id });
      return { success: true, refundId: refund.id, amount: refund.amount / 100 };
    } catch (error) {
      logger.error('Refund error:', error.message);
      throw new Error('Refund failed');
    }
  }

  verifyWebhookSignature(body, signature) {
    this._checkConfigured();
    const expected = crypto.createHmac('sha256', this.webhookSecret).update(JSON.stringify(body)).digest('hex');
    return expected === signature;
  }
}

module.exports = new RazorpayService();