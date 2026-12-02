const axios = require('axios');
const logger = require('../utils/logger');

class WATIService {
  constructor() {
    this.apiUrl = process.env.WATI_API_URL;
    this.apiKey = process.env.WATI_API_KEY;
    this.client = axios.create({
      baseURL: this.apiUrl,
      headers: { 'Authorization': `Bearer ${this.apiKey}`, 'Content-Type': 'application/json' },
    });
  }

  async sendTemplate(phone, templateName, parameters = []) {
    try {
      const formattedPhone = phone.replace(/^\+/, '');
      const response = await this.client.post('/api/v1/sendTemplateMessage', {
        whatsappNumber: formattedPhone,
        templateName,
        parameters,
        broadcast_name: 'Welnaceuticals',
      });
      logger.info(`WhatsApp sent to ${formattedPhone}`);
      return { success: true, messageId: response.data?.result?.messageId };
    } catch (error) {
      logger.error('WATI error:', error.message);
      throw new Error('Failed to send WhatsApp');
    }
  }

  async sendOTP(phone, otp) {
    return this.sendTemplate(phone, 'otp_verification', [{ name: 'otp', value: otp }]);
  }

  async sendOrderConfirmation(phone, data) {
    return this.sendTemplate(phone, 'order_confirmation', [
      { name: 'order_number', value: data.orderNumber },
      { name: 'total', value: `₹${data.total}` },
      { name: 'items_count', value: String(data.itemsCount) },
    ]);
  }

  async sendOrderShipped(phone, data) {
    return this.sendTemplate(phone, 'order_shipped', [
      { name: 'order_number', value: data.orderNumber },
      { name: 'tracking_number', value: data.trackingNumber },
    ]);
  }

  async sendOrderDelivered(phone, data) {
    return this.sendTemplate(phone, 'order_delivered', [
      { name: 'order_number', value: data.orderNumber },
      { name: 'customer_name', value: data.customerName || 'there' },
    ]);
  }
}

module.exports = new WATIService();
