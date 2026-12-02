const axios = require('axios');
const logger = require('../utils/logger');

class MSG91Service {
  constructor() {
    this.authKey = process.env.MSG91_AUTH_KEY;
    this.senderId = process.env.MSG91_SENDER_ID || 'WELNAC';
    this.dltTeId = process.env.MSG91_DLT_TE_ID;
    this.emailFrom = process.env.MSG91_EMAIL_FROM || 'noreply@welnaceuticals.in';
    this.baseUrl = 'https://control.msg91.com/api/v5';
  }

  async sendOTP(phone, otp) {
    try {
      const formattedPhone = phone.replace(/^\+?91/, '');
      const response = await axios.post(`${this.baseUrl}/otp`, {
        mobile: `91${formattedPhone}`,
        otp,
        sender: this.senderId,
        authkey: this.authKey,
        template_id: this.dltTeId,
      });
      logger.info(`OTP sent to ${formattedPhone}`);
      return { success: response.data.type === 'success' };
    } catch (error) {
      logger.error('MSG91 OTP error:', error.message);
      throw new Error('Failed to send OTP');
    }
  }

  async sendSMS(phone, message) {
    try {
      const formattedPhone = phone.replace(/^\+?91/, '');
      await axios.post(`${this.baseUrl}/flow`, {
        flow_id: this.dltTeId,
        sender: this.senderId,
        mobiles: `91${formattedPhone}`,
        authkey: this.authKey,
        VAR1: message,
      });
      return { success: true };
    } catch (error) {
      logger.error('MSG91 SMS error:', error.message);
      throw new Error('Failed to send SMS');
    }
  }

  async sendEmail(to, subject, body) {
    try {
      await axios.post('https://api.msg91.com/api/v5/email/send', {
        to: [{ email: to }],
        from: { email: this.emailFrom, name: 'Welnaceuticals' },
        subject,
        body,
      }, { headers: { 'authkey': this.authKey } });
      return { success: true };
    } catch (error) {
      logger.error('MSG91 Email error:', error.message);
      throw new Error('Failed to send email');
    }
  }

  async sendMagicLinkEmail(email, magicLink) {
    const body = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #F97316, #22C55E); padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">🌿 Welnaceuticals</h1>
          <p style="color: rgba(255,255,255,0.8);">Premium Ayurvedic Wellness</p>
        </div>
        <div style="padding: 30px; background: #fff;">
          <h2>Sign in to your account</h2>
          <p>Click below to sign in. Link expires in 15 minutes.</p>
          <a href="${magicLink}" style="display: inline-block; background: #F97316; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; margin: 20px 0;">Sign In</a>
        </div>
        <div style="padding: 20px; background: #f5f5f5; text-align: center; font-size: 12px; color: #999;">
          © Saroni Wellness
        </div>
      </div>`;
    return this.sendEmail(email, 'Sign in to Welnaceuticals', body);
  }

  async sendOrderConfirmationSMS(phone, orderNumber, total) {
    return this.sendSMS(phone, `Your order #${orderNumber} worth ₹${total} placed successfully. Track on app. - Welnaceuticals`);
  }
}

module.exports = new MSG91Service();
