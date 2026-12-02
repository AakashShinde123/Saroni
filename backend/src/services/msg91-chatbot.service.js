/**
 * MSG91 CHATBOT SERVICE
 * Welnaceuticals
 * 
 * MSG91 WhatsApp Business API Integration
 * Supports: WhatsApp, SMS fallback, Email
 */

const axios = require('axios');

class MSG91ChatbotService {
  constructor() {
    this.baseUrl = 'https://api.msg91.com/api/v5';
    this.whatsappUrl = 'https://api.msg91.com/api/v5/whatsapp';
    this.authKey = process.env.MSG91_AUTH_KEY;
    this.senderId = process.env.MSG91_SENDER_ID || 'WELNAC';
    this.integratedNumber = process.env.MSG91_WHATSAPP_NUMBER;
  }

  /**
   * Send WhatsApp text message
   */
  async sendMessage(phone, message) {
    try {
      const response = await axios.post(
        `${this.whatsappUrl}/sendMessage`,
        {
          integrated_number: this.integratedNumber,
          content_type: 'text',
          payload: {
            to: this.formatPhone(phone),
            type: 'text',
            text: {
              body: message,
            },
          },
        },
        {
          headers: {
            'authkey': this.authKey,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        success: true,
        messageId: response.data?.data?.id,
        provider: 'msg91',
      };
    } catch (error) {
      console.error('MSG91 send error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Send WhatsApp template message
   */
  async sendTemplate(phone, templateName, parameters) {
    try {
      const response = await axios.post(
        `${this.whatsappUrl}/sendTemplate`,
        {
          integrated_number: this.integratedNumber,
          content_type: 'template',
          payload: {
            to: this.formatPhone(phone),
            type: 'template',
            template: {
              name: templateName,
              language: {
                code: 'en',
                policy: 'deterministic',
              },
              components: parameters,
            },
          },
        },
        {
          headers: {
            'authkey': this.authKey,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        success: true,
        messageId: response.data?.data?.id,
        provider: 'msg91',
      };
    } catch (error) {
      console.error('MSG91 template error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Send WhatsApp interactive buttons
   */
  async sendButtons(phone, body, buttons) {
    try {
      const response = await axios.post(
        `${this.whatsappUrl}/sendMessage`,
        {
          integrated_number: this.integratedNumber,
          content_type: 'interactive',
          payload: {
            to: this.formatPhone(phone),
            type: 'interactive',
            interactive: {
              type: 'button',
              body: {
                text: body,
              },
              action: {
                buttons: buttons.slice(0, 3).map((btn, idx) => ({
                  type: 'reply',
                  reply: {
                    id: btn.id || `btn_${idx}`,
                    title: btn.title.substring(0, 20), // Max 20 chars
                  },
                })),
              },
            },
          },
        },
        {
          headers: {
            'authkey': this.authKey,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        success: true,
        messageId: response.data?.data?.id,
        provider: 'msg91',
      };
    } catch (error) {
      console.error('MSG91 buttons error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Send WhatsApp list message
   */
  async sendList(phone, body, buttonText, sections) {
    try {
      const response = await axios.post(
        `${this.whatsappUrl}/sendMessage`,
        {
          integrated_number: this.integratedNumber,
          content_type: 'interactive',
          payload: {
            to: this.formatPhone(phone),
            type: 'interactive',
            interactive: {
              type: 'list',
              body: {
                text: body,
              },
              action: {
                button: buttonText,
                sections: sections.map(section => ({
                  title: section.title,
                  rows: section.rows.map(row => ({
                    id: row.id,
                    title: row.title.substring(0, 24),
                    description: row.description?.substring(0, 72) || '',
                  })),
                })),
              },
            },
          },
        },
        {
          headers: {
            'authkey': this.authKey,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        success: true,
        messageId: response.data?.data?.id,
        provider: 'msg91',
      };
    } catch (error) {
      console.error('MSG91 list error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Send WhatsApp media message
   */
  async sendMedia(phone, type, mediaUrl, caption = '') {
    try {
      const payload = {
        to: this.formatPhone(phone),
        type: type, // image, video, audio, document
      };

      payload[type] = {
        link: mediaUrl,
      };

      if (caption && (type === 'image' || type === 'video' || type === 'document')) {
        payload[type].caption = caption;
      }

      const response = await axios.post(
        `${this.whatsappUrl}/sendMessage`,
        {
          integrated_number: this.integratedNumber,
          content_type: type,
          payload,
        },
        {
          headers: {
            'authkey': this.authKey,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        success: true,
        messageId: response.data?.data?.id,
        provider: 'msg91',
      };
    } catch (error) {
      console.error('MSG91 media error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Send WhatsApp location
   */
  async sendLocation(phone, latitude, longitude, name, address) {
    try {
      const response = await axios.post(
        `${this.whatsappUrl}/sendMessage`,
        {
          integrated_number: this.integratedNumber,
          content_type: 'location',
          payload: {
            to: this.formatPhone(phone),
            type: 'location',
            location: {
              latitude,
              longitude,
              name,
              address,
            },
          },
        },
        {
          headers: {
            'authkey': this.authKey,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        success: true,
        messageId: response.data?.data?.id,
        provider: 'msg91',
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get message status
   */
  async getMessageStatus(messageId) {
    try {
      const response = await axios.get(
        `${this.whatsappUrl}/getMessageStatus/${messageId}`,
        {
          headers: {
            'authkey': this.authKey,
          },
        }
      );

      return {
        success: true,
        status: response.data?.data?.status,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get analytics
   */
  async getAnalytics(startDate, endDate) {
    try {
      const response = await axios.get(
        `${this.whatsappUrl}/analytics`,
        {
          params: {
            start_date: startDate,
            end_date: endDate,
          },
          headers: {
            'authkey': this.authKey,
          },
        }
      );

      return {
        success: true,
        analytics: response.data?.data,
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Process incoming webhook
   */
  processWebhook(body) {
    // MSG91 webhook payload structure
    const { payload } = body;
    
    if (!payload) return null;

    return {
      phone: payload.sender?.phone || payload.from,
      message: payload.payload?.text?.body || '',
      messageId: payload.id,
      timestamp: payload.timestamp,
      type: payload.type,
      // For interactive responses
      buttonId: payload.payload?.button?.payload,
      listId: payload.payload?.list_reply?.id,
    };
  }

  /**
   * Format phone number
   */
  formatPhone(phone) {
    // Remove any non-digit characters
    let cleaned = phone.replace(/\D/g, '');
    
    // Add country code if missing
    if (cleaned.length === 10) {
      cleaned = '91' + cleaned;
    }
    
    return cleaned;
  }

  /**
   * Send order confirmation
   */
  async sendOrderConfirmation(phone, order) {
    const message = `
🛒 *Order Confirmed!*

Order: #${order.orderNumber}
Total: ₹${order.total.toLocaleString('en-IN')}

Items:
${order.items.map(i => `• ${i.name} x${i.quantity}`).join('\n')}

We'll notify you when it ships!

Track: ${process.env.FRONTEND_URL}/track-order?id=${order.id}
    `.trim();

    return this.sendMessage(phone, message);
  }

  /**
   * Send shipping update
   */
  async sendShippingUpdate(phone, order) {
    return this.sendButtons(phone,
      `📦 Your order #${order.orderNumber} has been shipped!\n\nTracking: ${order.trackingNumber}\nExpected: ${order.estimatedDelivery}`,
      [
        { id: 'track', title: '📍 Track Order' },
        { id: 'help', title: '❓ Need Help' },
      ]
    );
  }

  /**
   * Send delivery confirmation
   */
  async sendDeliveryConfirmation(phone, order) {
    return this.sendButtons(phone,
      `🎉 Your order #${order.orderNumber} has been delivered!\n\nWe hope you love your products. Would you like to leave a review?`,
      [
        { id: 'review', title: '⭐ Leave Review' },
        { id: 'reorder', title: '🔄 Reorder' },
        { id: 'help', title: '❓ Need Help' },
      ]
    );
  }
}

module.exports = MSG91ChatbotService;
