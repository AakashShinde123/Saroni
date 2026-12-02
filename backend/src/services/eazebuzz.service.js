const axios = require('axios');
const crypto = require('crypto');
const logger = require('../utils/logger');

class EazebuzzService {
  constructor() {
    this.key = process.env.EAZEBUZZ_KEY;
    this.salt = process.env.EAZEBUZZ_SALT;
    this.baseUrl = process.env.EAZEBUZZ_ENV === 'production' ? 'https://pay.eazebuzz.in' : 'https://testpay.easebuzz.in';
  }

  generateHash(params) {
    const str = `${this.key}|${params.txnid}|${params.amount}|${params.productinfo}|${params.firstname}|${params.email}|||||||||||${this.salt}`;
    return crypto.createHash('sha512').update(str).digest('hex');
  }

  verifyHash(params) {
    const str = `${this.salt}|${params.status}|||||||||||${params.email}|${params.firstname}|${params.productinfo}|${params.amount}|${params.txnid}|${this.key}`;
    return crypto.createHash('sha512').update(str).digest('hex') === params.hash;
  }

  async initiatePayment(orderData, customerData) {
    try {
      const txnid = `TXN${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
      const params = {
        key: this.key, txnid,
        amount: parseFloat(orderData.amount).toFixed(2),
        productinfo: 'Welnaceuticals Order',
        firstname: customerData.firstName,
        email: customerData.email,
        phone: customerData.phone,
        surl: `${process.env.APP_URL}/api/v1/payments/eazebuzz/success`,
        furl: `${process.env.APP_URL}/api/v1/payments/eazebuzz/failure`,
        udf1: orderData.orderId || '',
      };
      params.hash = this.generateHash(params);

      const response = await axios.post(`${this.baseUrl}/payment/initiateLink`, new URLSearchParams(params), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });

      if (response.data.status === 1) {
        logger.info('Eazebuzz payment initiated', { txnid });
        return { success: true, txnid, paymentUrl: `${this.baseUrl}/pay/${response.data.data}` };
      }
      throw new Error(response.data.error_desc);
    } catch (error) {
      logger.error('Eazebuzz error:', error.message);
      throw new Error('Payment initiation failed');
    }
  }

  processResponse(params) {
    if (!this.verifyHash(params)) return { success: false, error: 'Invalid signature' };
    return params.status.toLowerCase() === 'success'
      ? { success: true, txnid: params.txnid, paymentId: params.easepayid, amount: parseFloat(params.amount), orderId: params.udf1 }
      : { success: false, error: params.error_Message || 'Payment failed' };
  }
}

module.exports = new EazebuzzService();
