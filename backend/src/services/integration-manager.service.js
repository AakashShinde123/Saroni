/**
 * UNIFIED INTEGRATION MANAGER
 * Welnaceuticals
 * 
 * Central hub for managing all integrations:
 * - Payment Gateways (Razorpay, Eazebuzz)
 * - WhatsApp Providers (MSG91, WATI, Meta Cloud API)
 * - SMS Providers
 * - Email Providers
 * 
 * Switch between providers with a single button press!
 */

const MSG91ChatbotService = require('./msg91-chatbot.service');
const { WhatsAppService } = require('./whatsapp-chatbot.service');
const RazorpayService = require('./razorpay.service');
const EazebuzzService = require('./eazebuzz.service');

// =============================================================================
// INTEGRATION CONFIGURATION SCHEMA
// =============================================================================

const DEFAULT_CONFIG = {
  // Payment Gateway Configuration
  payment: {
    primary: 'razorpay', // razorpay | eazebuzz
    fallback: 'eazebuzz',
    razorpay: {
      enabled: true,
      testMode: true,
    },
    eazebuzz: {
      enabled: true,
      testMode: true,
    },
  },
  
  // WhatsApp Provider Configuration
  whatsapp: {
    primary: 'msg91', // msg91 | wati | meta
    fallback: 'wati',
    msg91: {
      enabled: true,
    },
    wati: {
      enabled: true,
    },
    meta: {
      enabled: false,
    },
  },
  
  // SMS Provider Configuration
  sms: {
    primary: 'msg91',
    fallback: null,
    msg91: {
      enabled: true,
    },
  },
  
  // Email Provider Configuration
  email: {
    primary: 'msg91',
    fallback: null,
    msg91: {
      enabled: true,
    },
  },
  
  // Call Center Configuration
  callCenter: {
    primary: 'exotel', // exotel | knowlarity | ozonetel
    fallback: 'knowlarity',
    exotel: { enabled: true },
    knowlarity: { enabled: true },
    ozonetel: { enabled: false },
    myoperator: { enabled: false },
  },
  
  // AI Provider Configuration
  ai: {
    primary: 'anthropic',
    anthropic: {
      enabled: true,
      model: 'claude-sonnet-4-20250514',
    },
  },
};

// =============================================================================
// INTEGRATION MANAGER CLASS
// =============================================================================

class IntegrationManager {
  constructor(prisma) {
    this.prisma = prisma;
    this.config = { ...DEFAULT_CONFIG };
    
    // Initialize service instances
    this.services = {
      payment: {
        razorpay: null,
        eazebuzz: null,
      },
      whatsapp: {
        msg91: null,
        wati: null,
        meta: null,
      },
    };
  }

  /**
   * Initialize all services based on config
   */
  async initialize() {
    // Load config from database
    await this.loadConfig();
    
    // Initialize payment services
    if (this.config.payment.razorpay.enabled) {
      this.services.payment.razorpay = new RazorpayService();
    }
    if (this.config.payment.eazebuzz.enabled) {
      this.services.payment.eazebuzz = new EazebuzzService();
    }
    
    // Initialize WhatsApp services
    if (this.config.whatsapp.msg91.enabled) {
      this.services.whatsapp.msg91 = new MSG91ChatbotService();
    }
    if (this.config.whatsapp.wati.enabled || this.config.whatsapp.meta.enabled) {
      this.services.whatsapp.wati = new WhatsAppService();
    }
    
    return this;
  }

  /**
   * Load configuration from database
   */
  async loadConfig() {
    try {
      const setting = await this.prisma.setting.findUnique({
        where: { key: 'integration_config' },
      });
      
      if (setting?.value) {
        this.config = { ...DEFAULT_CONFIG, ...JSON.parse(setting.value) };
      }
    } catch (error) {
      console.error('Failed to load integration config:', error);
    }
  }

  /**
   * Save configuration to database
   */
  async saveConfig() {
    try {
      await this.prisma.setting.upsert({
        where: { key: 'integration_config' },
        update: { value: JSON.stringify(this.config) },
        create: { key: 'integration_config', value: JSON.stringify(this.config) },
      });
    } catch (error) {
      console.error('Failed to save integration config:', error);
      throw error;
    }
  }

  /**
   * Get current configuration
   */
  getConfig() {
    return this.config;
  }

  // ===========================================================================
  // PAYMENT GATEWAY METHODS
  // ===========================================================================

  /**
   * Set primary payment gateway
   */
  async setPaymentGateway(provider) {
    if (!['razorpay', 'eazebuzz'].includes(provider)) {
      throw new Error('Invalid payment provider');
    }
    
    if (!this.config.payment[provider].enabled) {
      throw new Error(`${provider} is not enabled`);
    }
    
    this.config.payment.primary = provider;
    await this.saveConfig();
    
    return { success: true, primary: provider };
  }

  /**
   * Toggle payment gateway
   */
  async togglePaymentGateway(provider, enabled) {
    if (!['razorpay', 'eazebuzz'].includes(provider)) {
      throw new Error('Invalid payment provider');
    }
    
    this.config.payment[provider].enabled = enabled;
    
    // Reinitialize service if enabled
    if (enabled) {
      if (provider === 'razorpay') {
        this.services.payment.razorpay = new RazorpayService();
      } else {
        this.services.payment.eazebuzz = new EazebuzzService();
      }
    } else {
      this.services.payment[provider] = null;
      
      // Switch primary if disabled
      if (this.config.payment.primary === provider) {
        this.config.payment.primary = provider === 'razorpay' ? 'eazebuzz' : 'razorpay';
      }
    }
    
    await this.saveConfig();
    return { success: true, provider, enabled };
  }

  /**
   * Set payment gateway test mode
   */
  async setPaymentTestMode(provider, testMode) {
    this.config.payment[provider].testMode = testMode;
    await this.saveConfig();
    return { success: true, provider, testMode };
  }

  /**
   * Get active payment service
   */
  getPaymentService() {
    const primary = this.config.payment.primary;
    const service = this.services.payment[primary];
    
    if (!service) {
      // Try fallback
      const fallback = this.config.payment.fallback;
      return this.services.payment[fallback];
    }
    
    return service;
  }

  /**
   * Create payment order (uses active gateway)
   */
  async createPaymentOrder(amount, orderId, customerInfo) {
    const service = this.getPaymentService();
    const provider = this.config.payment.primary;
    
    if (provider === 'razorpay') {
      const order = await service.createOrder(amount, 'INR', orderId);
      return {
        provider: 'razorpay',
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        key: process.env.RAZORPAY_KEY_ID,
      };
    } else {
      const payment = await service.initiatePayment({
        amount,
        orderId,
        customerName: customerInfo.name,
        customerEmail: customerInfo.email,
        customerPhone: customerInfo.phone,
      });
      return {
        provider: 'eazebuzz',
        accessKey: payment.accessKey,
        paymentUrl: payment.paymentUrl,
      };
    }
  }

  /**
   * Verify payment (uses active gateway)
   */
  async verifyPayment(paymentData) {
    const provider = paymentData.provider || this.config.payment.primary;
    const service = this.services.payment[provider];
    
    if (provider === 'razorpay') {
      return service.verifyPayment(
        paymentData.razorpay_order_id,
        paymentData.razorpay_payment_id,
        paymentData.razorpay_signature
      );
    } else {
      return service.verifyPayment(paymentData);
    }
  }

  // ===========================================================================
  // WHATSAPP METHODS
  // ===========================================================================

  /**
   * Set primary WhatsApp provider
   */
  async setWhatsAppProvider(provider) {
    if (!['msg91', 'wati', 'meta'].includes(provider)) {
      throw new Error('Invalid WhatsApp provider');
    }
    
    if (!this.config.whatsapp[provider].enabled) {
      throw new Error(`${provider} is not enabled`);
    }
    
    this.config.whatsapp.primary = provider;
    await this.saveConfig();
    
    return { success: true, primary: provider };
  }

  /**
   * Toggle WhatsApp provider
   */
  async toggleWhatsAppProvider(provider, enabled) {
    if (!['msg91', 'wati', 'meta'].includes(provider)) {
      throw new Error('Invalid WhatsApp provider');
    }
    
    this.config.whatsapp[provider].enabled = enabled;
    
    // Reinitialize service if enabled
    if (enabled) {
      if (provider === 'msg91') {
        this.services.whatsapp.msg91 = new MSG91ChatbotService();
      } else {
        this.services.whatsapp.wati = new WhatsAppService();
      }
    } else {
      if (provider === 'msg91') {
        this.services.whatsapp.msg91 = null;
      }
      
      // Switch primary if disabled
      if (this.config.whatsapp.primary === provider) {
        const alternatives = ['msg91', 'wati', 'meta'].filter(p => 
          p !== provider && this.config.whatsapp[p].enabled
        );
        if (alternatives.length > 0) {
          this.config.whatsapp.primary = alternatives[0];
        }
      }
    }
    
    await this.saveConfig();
    return { success: true, provider, enabled };
  }

  /**
   * Get active WhatsApp service
   */
  getWhatsAppService() {
    const primary = this.config.whatsapp.primary;
    
    if (primary === 'msg91') {
      return this.services.whatsapp.msg91;
    }
    
    // WATI and Meta use same service class
    return this.services.whatsapp.wati;
  }

  /**
   * Send WhatsApp message (uses active provider)
   */
  async sendWhatsAppMessage(phone, message) {
    const service = this.getWhatsAppService();
    const provider = this.config.whatsapp.primary;
    
    try {
      const result = await service.sendMessage(phone, message);
      return { ...result, provider };
    } catch (error) {
      // Try fallback
      const fallback = this.config.whatsapp.fallback;
      if (fallback && fallback !== provider && this.config.whatsapp[fallback].enabled) {
        console.log(`WhatsApp fallback to ${fallback}`);
        const fallbackService = fallback === 'msg91' 
          ? this.services.whatsapp.msg91 
          : this.services.whatsapp.wati;
        return fallbackService.sendMessage(phone, message);
      }
      throw error;
    }
  }

  /**
   * Send WhatsApp buttons
   */
  async sendWhatsAppButtons(phone, body, buttons) {
    const service = this.getWhatsAppService();
    return service.sendButtons(phone, body, buttons);
  }

  /**
   * Send WhatsApp list
   */
  async sendWhatsAppList(phone, body, buttonText, sections) {
    const service = this.getWhatsAppService();
    return service.sendList(phone, body, buttonText, sections);
  }

  // ===========================================================================
  // CALL CENTER METHODS
  // ===========================================================================

  /**
   * Set primary call center provider
   */
  async setCallCenterProvider(provider) {
    if (!['exotel', 'knowlarity', 'ozonetel', 'myoperator'].includes(provider)) {
      throw new Error('Invalid call center provider');
    }
    
    this.config.callCenter.primary = provider;
    await this.saveConfig();
    
    return { success: true, primary: provider };
  }

  /**
   * Toggle call center provider
   */
  async toggleCallCenterProvider(provider, enabled) {
    this.config.callCenter[provider] = { enabled };
    await this.saveConfig();
    return { success: true, provider, enabled };
  }

  // ===========================================================================
  // GENERAL SETTINGS
  // ===========================================================================

  /**
   * Get all integration statuses
   */
  getIntegrationStatus() {
    return {
      payment: {
        primary: this.config.payment.primary,
        razorpay: {
          enabled: this.config.payment.razorpay.enabled,
          testMode: this.config.payment.razorpay.testMode,
          configured: !!process.env.RAZORPAY_KEY_ID,
        },
        eazebuzz: {
          enabled: this.config.payment.eazebuzz.enabled,
          testMode: this.config.payment.eazebuzz.testMode,
          configured: !!process.env.EAZEBUZZ_KEY,
        },
      },
      whatsapp: {
        primary: this.config.whatsapp.primary,
        msg91: {
          enabled: this.config.whatsapp.msg91.enabled,
          configured: !!process.env.MSG91_AUTH_KEY && !!process.env.MSG91_WHATSAPP_NUMBER,
        },
        wati: {
          enabled: this.config.whatsapp.wati.enabled,
          configured: !!process.env.WATI_API_TOKEN,
        },
        meta: {
          enabled: this.config.whatsapp.meta.enabled,
          configured: !!process.env.WHATSAPP_CLOUD_TOKEN,
        },
      },
      callCenter: {
        primary: this.config.callCenter.primary,
        exotel: {
          enabled: this.config.callCenter.exotel.enabled,
          configured: !!process.env.EXOTEL_API_KEY,
        },
        knowlarity: {
          enabled: this.config.callCenter.knowlarity.enabled,
          configured: !!process.env.KNOWLARITY_API_KEY,
        },
        ozonetel: {
          enabled: this.config.callCenter.ozonetel.enabled,
          configured: !!process.env.OZONETEL_API_KEY,
        },
      },
      sms: {
        primary: this.config.sms.primary,
        msg91: {
          enabled: this.config.sms.msg91.enabled,
          configured: !!process.env.MSG91_AUTH_KEY,
        },
      },
      ai: {
        primary: this.config.ai.primary,
        anthropic: {
          enabled: this.config.ai.anthropic.enabled,
          configured: !!process.env.ANTHROPIC_API_KEY,
        },
      },
    };
  }

  /**
   * Test integration connection
   */
  async testIntegration(type, provider) {
    try {
      switch (type) {
        case 'payment':
          if (provider === 'razorpay') {
            // Test Razorpay connection
            const razorpay = this.services.payment.razorpay;
            await razorpay.instance.orders.all({ count: 1 });
            return { success: true, message: 'Razorpay connected successfully' };
          } else if (provider === 'eazebuzz') {
            return { success: true, message: 'Eazebuzz configured (test on payment)' };
          }
          break;
          
        case 'whatsapp':
          if (provider === 'msg91') {
            // MSG91 doesn't have a test endpoint, return configured status
            return { 
              success: !!process.env.MSG91_AUTH_KEY, 
              message: process.env.MSG91_AUTH_KEY ? 'MSG91 configured' : 'MSG91 not configured',
            };
          } else if (provider === 'wati') {
            return {
              success: !!process.env.WATI_API_TOKEN,
              message: process.env.WATI_API_TOKEN ? 'WATI configured' : 'WATI not configured',
            };
          }
          break;
          
        default:
          return { success: false, message: 'Unknown integration type' };
      }
    } catch (error) {
      return { success: false, message: error.message };
    }
  }
}

// =============================================================================
// SINGLETON INSTANCE
// =============================================================================

let managerInstance = null;

const getIntegrationManager = async (prisma) => {
  if (!managerInstance) {
    managerInstance = new IntegrationManager(prisma);
    await managerInstance.initialize();
  }
  return managerInstance;
};

module.exports = {
  IntegrationManager,
  getIntegrationManager,
  DEFAULT_CONFIG,
};
