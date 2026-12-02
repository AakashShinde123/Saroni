/**
 * AI-POWERED WHATSAPP CHATBOT SERVICE
 * Welnaceuticals
 * 
 * Features:
 * - AI Health Consultant via WhatsApp
 * - Product Recommendations
 * - Order Status & Tracking
 * - Appointment Booking
 * - FAQ & Support
 * - Multi-language Support
 * - Context-aware Conversations
 * - Human Handoff
 */

const Anthropic = require('@anthropic-ai/sdk');
const axios = require('axios');

// =============================================================================
// WHATSAPP CLOUD API / WATI INTEGRATION
// =============================================================================

class WhatsAppService {
  constructor() {
    // WATI Configuration
    this.watiApiUrl = process.env.WATI_API_URL;
    this.watiToken = process.env.WATI_API_TOKEN;
    
    // WhatsApp Cloud API (Meta) - Alternative
    this.metaApiUrl = 'https://graph.facebook.com/v18.0';
    this.metaToken = process.env.WHATSAPP_CLOUD_TOKEN;
    this.phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    
    // Use WATI by default, fallback to Meta Cloud API
    this.provider = process.env.WHATSAPP_PROVIDER || 'wati';
  }

  /**
   * Send text message
   */
  async sendMessage(phone, message) {
    if (this.provider === 'wati') {
      return this.sendWatiMessage(phone, message);
    }
    return this.sendMetaMessage(phone, message);
  }

  /**
   * Send via WATI
   */
  async sendWatiMessage(phone, message) {
    try {
      const response = await axios.post(
        `${this.watiApiUrl}/api/v1/sendSessionMessage/${phone}`,
        { messageText: message },
        {
          headers: {
            'Authorization': `Bearer ${this.watiToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return { success: true, messageId: response.data.id };
    } catch (error) {
      console.error('WATI send error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Send via Meta Cloud API
   */
  async sendMetaMessage(phone, message) {
    try {
      const response = await axios.post(
        `${this.metaApiUrl}/${this.phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          to: phone,
          type: 'text',
          text: { body: message },
        },
        {
          headers: {
            'Authorization': `Bearer ${this.metaToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return { success: true, messageId: response.data.messages[0].id };
    } catch (error) {
      console.error('Meta send error:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Send interactive buttons
   */
  async sendButtons(phone, body, buttons) {
    if (this.provider === 'wati') {
      // WATI interactive message
      return this.sendWatiInteractive(phone, body, buttons);
    }
    
    // Meta Cloud API
    try {
      const response = await axios.post(
        `${this.metaApiUrl}/${this.phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          to: phone,
          type: 'interactive',
          interactive: {
            type: 'button',
            body: { text: body },
            action: {
              buttons: buttons.map((btn, idx) => ({
                type: 'reply',
                reply: { id: btn.id || `btn_${idx}`, title: btn.title },
              })),
            },
          },
        },
        {
          headers: {
            'Authorization': `Bearer ${this.metaToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return { success: true, messageId: response.data.messages[0].id };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Send list message
   */
  async sendList(phone, body, buttonText, sections) {
    try {
      const response = await axios.post(
        `${this.metaApiUrl}/${this.phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          to: phone,
          type: 'interactive',
          interactive: {
            type: 'list',
            body: { text: body },
            action: {
              button: buttonText,
              sections: sections,
            },
          },
        },
        {
          headers: {
            'Authorization': `Bearer ${this.metaToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return { success: true, messageId: response.data.messages[0].id };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Send product catalog
   */
  async sendProductCatalog(phone, products) {
    const productList = products.map(p => 
      `🌿 *${p.name}*\n₹${p.price}\n${p.description?.substring(0, 50)}...\n`
    ).join('\n');
    
    return this.sendMessage(phone, 
      `Here are some products for you:\n\n${productList}\n\nReply with product name to learn more or type "order" to place an order.`
    );
  }

  /**
   * Send order status
   */
  async sendOrderStatus(phone, order) {
    const statusEmoji = {
      'PENDING': '⏳',
      'CONFIRMED': '✅',
      'PROCESSING': '📦',
      'SHIPPED': '🚚',
      'DELIVERED': '🎉',
      'CANCELLED': '❌',
    };

    const message = `
📋 *Order Update*

Order: #${order.orderNumber}
Status: ${statusEmoji[order.status] || '📦'} ${order.status}
${order.trackingNumber ? `\nTracking: ${order.trackingNumber}` : ''}
${order.estimatedDelivery ? `\nEstimated Delivery: ${order.estimatedDelivery}` : ''}

Total: ₹${order.total.toLocaleString('en-IN')}

Reply "track" for live tracking or "help" for assistance.
    `.trim();

    return this.sendMessage(phone, message);
  }

  /**
   * Send template message
   */
  async sendTemplate(phone, templateName, parameters) {
    if (this.provider === 'wati') {
      try {
        const response = await axios.post(
          `${this.watiApiUrl}/api/v1/sendTemplateMessage/${phone}`,
          {
            template_name: templateName,
            broadcast_name: `bot_${Date.now()}`,
            parameters: parameters,
          },
          {
            headers: {
              'Authorization': `Bearer ${this.watiToken}`,
              'Content-Type': 'application/json',
            },
          }
        );
        return { success: true, messageId: response.data.id };
      } catch (error) {
        throw error;
      }
    }
    
    // Meta Cloud API template
    try {
      const response = await axios.post(
        `${this.metaApiUrl}/${this.phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          to: phone,
          type: 'template',
          template: {
            name: templateName,
            language: { code: 'en' },
            components: parameters,
          },
        },
        {
          headers: {
            'Authorization': `Bearer ${this.metaToken}`,
            'Content-Type': 'application/json',
          },
        }
      );
      return { success: true, messageId: response.data.messages[0].id };
    } catch (error) {
      throw error;
    }
  }
}

// =============================================================================
// AI CHATBOT ENGINE
// =============================================================================

class AIChatbot {
  constructor(prisma) {
    this.prisma = prisma;
    this.anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    this.whatsapp = new WhatsAppService();
    
    // Conversation context cache (use Redis in production)
    this.conversationCache = new Map();
  }

  /**
   * Get or create conversation context
   */
  async getConversation(phone) {
    // Check cache first
    if (this.conversationCache.has(phone)) {
      return this.conversationCache.get(phone);
    }

    // Load from database
    let conversation = await this.prisma.whatsAppConversation.findUnique({
      where: { phone },
      include: { messages: { take: 20, orderBy: { createdAt: 'desc' } } },
    });

    if (!conversation) {
      conversation = await this.prisma.whatsAppConversation.create({
        data: {
          phone,
          status: 'ACTIVE',
          context: {},
        },
        include: { messages: true },
      });
    }

    this.conversationCache.set(phone, conversation);
    return conversation;
  }

  /**
   * Save message to conversation
   */
  async saveMessage(conversationId, role, content, metadata = {}) {
    return this.prisma.whatsAppMessage.create({
      data: {
        conversationId,
        role,
        content,
        metadata,
      },
    });
  }

  /**
   * Process incoming message
   */
  async processMessage(phone, message, messageType = 'text') {
    try {
      const conversation = await this.getConversation(phone);
      
      // Save incoming message
      await this.saveMessage(conversation.id, 'user', message, { type: messageType });

      // Check for special commands
      const command = this.parseCommand(message);
      if (command) {
        return this.handleCommand(phone, command, conversation);
      }

      // Check if human handoff is active
      if (conversation.status === 'HUMAN_HANDOFF') {
        return this.notifyHumanAgent(phone, message, conversation);
      }

      // Determine intent and get AI response
      const response = await this.getAIResponse(phone, message, conversation);
      
      // Save bot response
      await this.saveMessage(conversation.id, 'assistant', response.message);
      
      // Send response via WhatsApp
      if (response.type === 'buttons') {
        await this.whatsapp.sendButtons(phone, response.message, response.buttons);
      } else if (response.type === 'list') {
        await this.whatsapp.sendList(phone, response.message, response.buttonText, response.sections);
      } else if (response.type === 'products') {
        await this.whatsapp.sendProductCatalog(phone, response.products);
      } else {
        await this.whatsapp.sendMessage(phone, response.message);
      }

      // Update conversation context
      await this.updateContext(conversation.id, response.context);

      return { success: true, response };
    } catch (error) {
      console.error('Chatbot error:', error);
      await this.whatsapp.sendMessage(phone, 
        "I apologize, but I encountered an issue. Please try again or type 'human' to speak with our support team."
      );
      return { success: false, error: error.message };
    }
  }

  /**
   * Parse special commands
   */
  parseCommand(message) {
    const text = message.toLowerCase().trim();
    
    const commands = {
      'hi': 'greeting', 'hello': 'greeting', 'hey': 'greeting', 'namaste': 'greeting',
      'help': 'help', 'menu': 'menu',
      'products': 'products', 'shop': 'products', 'buy': 'products',
      'order': 'order_status', 'track': 'track_order', 'my order': 'order_status',
      'human': 'human_handoff', 'agent': 'human_handoff', 'support': 'human_handoff',
      'cart': 'cart', 'checkout': 'checkout',
      'consult': 'health_consult', 'health': 'health_consult', 'doctor': 'health_consult',
      'skin': 'skin_analysis',
      'cancel': 'cancel',
      'thanks': 'thanks', 'thank you': 'thanks', 'bye': 'goodbye',
    };

    for (const [keyword, command] of Object.entries(commands)) {
      if (text.includes(keyword)) {
        return command;
      }
    }
    return null;
  }

  /**
   * Handle special commands
   */
  async handleCommand(phone, command, conversation) {
    switch (command) {
      case 'greeting':
        return this.sendGreeting(phone);
      
      case 'help':
      case 'menu':
        return this.sendMenu(phone);
      
      case 'products':
        return this.sendProductCategories(phone);
      
      case 'order_status':
        return this.handleOrderStatus(phone, conversation);
      
      case 'track_order':
        return this.handleTrackOrder(phone, conversation);
      
      case 'human_handoff':
        return this.initiateHumanHandoff(phone, conversation);
      
      case 'health_consult':
        return this.startHealthConsultation(phone, conversation);
      
      case 'skin_analysis':
        return this.startSkinAnalysis(phone, conversation);
      
      case 'thanks':
        await this.whatsapp.sendMessage(phone, 
          "You're welcome! 🙏 Is there anything else I can help you with? Type 'menu' to see options."
        );
        return { success: true };
      
      case 'goodbye':
        await this.whatsapp.sendMessage(phone, 
          "Thank you for chatting with Welnaceuticals! 🌿 Take care and stay healthy. We're here whenever you need us!"
        );
        return { success: true };
      
      default:
        return this.sendMenu(phone);
    }
  }

  /**
   * Send greeting message
   */
  async sendGreeting(phone) {
    // Check if returning customer
    const user = await this.prisma.user.findFirst({
      where: { phone: { contains: phone.slice(-10) } },
    });

    const greeting = user
      ? `Namaste ${user.firstName || 'there'}! 🙏 Welcome back to Welnaceuticals.`
      : `Namaste! 🙏 Welcome to Welnaceuticals - Your trusted partner for Ayurvedic wellness.`;

    await this.whatsapp.sendButtons(phone, 
      `${greeting}\n\nHow can I assist you today?`,
      [
        { id: 'browse', title: '🛒 Browse Products' },
        { id: 'consult', title: '👨‍⚕️ Health Consult' },
        { id: 'orders', title: '📦 My Orders' },
      ]
    );

    return { success: true };
  }

  /**
   * Send main menu
   */
  async sendMenu(phone) {
    await this.whatsapp.sendList(phone,
      "Here's what I can help you with:",
      "View Options",
      [
        {
          title: "Shopping",
          rows: [
            { id: 'browse_products', title: '🛒 Browse Products', description: 'Explore our Ayurvedic products' },
            { id: 'categories', title: '📂 Categories', description: 'Shop by category' },
            { id: 'offers', title: '🏷️ Offers', description: 'Current deals & discounts' },
          ],
        },
        {
          title: "Health Services",
          rows: [
            { id: 'ai_consult', title: '👨‍⚕️ AI Health Consult', description: 'Get personalized advice' },
            { id: 'skin_analysis', title: '✨ Skin Analysis', description: 'AI-powered skin assessment' },
            { id: 'dosha_quiz', title: '🧘 Dosha Quiz', description: 'Know your Ayurvedic body type' },
          ],
        },
        {
          title: "Orders & Support",
          rows: [
            { id: 'track_order', title: '📦 Track Order', description: 'Check order status' },
            { id: 'order_history', title: '📋 Order History', description: 'View past orders' },
            { id: 'human_support', title: '👤 Talk to Human', description: 'Connect with support' },
          ],
        },
      ]
    );

    return { success: true };
  }

  /**
   * Send product categories
   */
  async sendProductCategories(phone) {
    const categories = await this.prisma.category.findMany({
      where: { isActive: true },
      take: 10,
    });

    await this.whatsapp.sendList(phone,
      "Choose a category to explore our products:",
      "View Categories",
      [
        {
          title: "Product Categories",
          rows: categories.map(cat => ({
            id: `cat_${cat.id}`,
            title: cat.name,
            description: cat.description?.substring(0, 50) || '',
          })),
        },
      ]
    );

    return { success: true };
  }

  /**
   * Get AI response for general queries
   */
  async getAIResponse(phone, message, conversation) {
    // Build conversation history
    const history = conversation.messages
      .slice().reverse()
      .map(m => ({ role: m.role, content: m.content }));

    const systemPrompt = `You are a helpful Ayurvedic health consultant for Welnaceuticals, a premium Ayurvedic brand.

Your role:
- Provide Ayurvedic health advice and wellness tips
- Recommend products based on health concerns
- Answer questions about Ayurveda, doshas, and natural remedies
- Help with order inquiries and product information
- Be warm, professional, and culturally sensitive (Indian context)

Guidelines:
- Keep responses concise (under 300 characters for WhatsApp)
- Use emojis sparingly but appropriately
- For serious medical issues, recommend consulting a doctor
- For order/payment issues, offer to connect with human support
- Always maintain a helpful, caring tone

Products available: Skin care, Hair care, Immunity boosters, Digestive health, Women's health, Men's health, Joint & bone care

Current context: ${JSON.stringify(conversation.context || {})}`;

    const response = await this.anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 300,
      system: systemPrompt,
      messages: [
        ...history,
        { role: 'user', content: message },
      ],
    });

    const aiMessage = response.content[0].text;

    // Detect if products should be recommended
    const shouldRecommendProducts = /recommend|suggest|product|buy|which|what should/i.test(message);
    
    if (shouldRecommendProducts) {
      const products = await this.getRecommendedProducts(message);
      if (products.length > 0) {
        return {
          type: 'products',
          message: aiMessage,
          products,
          context: { lastIntent: 'product_recommendation' },
        };
      }
    }

    return {
      type: 'text',
      message: aiMessage,
      context: { lastIntent: 'general_query' },
    };
  }

  /**
   * Get recommended products based on query
   */
  async getRecommendedProducts(query) {
    // Simple keyword matching - enhance with AI/ML in production
    const keywords = query.toLowerCase().split(' ');
    
    const products = await this.prisma.product.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: keywords[0], mode: 'insensitive' } },
          { description: { contains: keywords[0], mode: 'insensitive' } },
          { tags: { hasSome: keywords } },
        ],
      },
      take: 5,
      select: {
        id: true,
        name: true,
        price: true,
        description: true,
        slug: true,
      },
    });

    return products;
  }

  /**
   * Handle order status inquiry
   */
  async handleOrderStatus(phone, conversation) {
    // Find user by phone
    const user = await this.prisma.user.findFirst({
      where: { phone: { contains: phone.slice(-10) } },
    });

    if (!user) {
      await this.whatsapp.sendMessage(phone,
        "I couldn't find any orders linked to this number. Please share your order number (e.g., WN/2024-25/00001) to check status."
      );
      await this.updateContext(conversation.id, { waitingFor: 'order_number' });
      return { success: true };
    }

    const recentOrders = await this.prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 3,
    });

    if (recentOrders.length === 0) {
      await this.whatsapp.sendMessage(phone,
        "You don't have any orders yet. Would you like to browse our products? Type 'products' to explore!"
      );
      return { success: true };
    }

    // Send most recent order status
    const latestOrder = recentOrders[0];
    await this.whatsapp.sendOrderStatus(phone, latestOrder);

    return { success: true };
  }

  /**
   * Start health consultation
   */
  async startHealthConsultation(phone, conversation) {
    await this.whatsapp.sendMessage(phone,
      `🩺 *AI Health Consultation*\n\nI'm here to provide Ayurvedic health guidance. Please describe your health concern or symptoms, and I'll suggest natural remedies and suitable products.\n\n⚠️ Note: This is not a substitute for professional medical advice.\n\nWhat health concern would you like to discuss?`
    );

    await this.updateContext(conversation.id, { 
      mode: 'health_consultation',
      startedAt: new Date().toISOString(),
    });

    return { success: true };
  }

  /**
   * Start skin analysis
   */
  async startSkinAnalysis(phone, conversation) {
    await this.whatsapp.sendMessage(phone,
      `✨ *AI Skin Analysis*\n\nI can analyze your skin and recommend suitable Ayurvedic skincare products.\n\n📸 Please send a clear photo of your face in good lighting (no filters).\n\nI'll analyze:\n• Skin type\n• Concerns (acne, pigmentation, etc.)\n• Personalized product recommendations`
    );

    await this.updateContext(conversation.id, { 
      mode: 'skin_analysis',
      waitingFor: 'image',
    });

    return { success: true };
  }

  /**
   * Initiate human handoff
   */
  async initiateHumanHandoff(phone, conversation) {
    // Update conversation status
    await this.prisma.whatsAppConversation.update({
      where: { id: conversation.id },
      data: { status: 'HUMAN_HANDOFF' },
    });

    // Create callback request
    await this.prisma.callbackRequest.create({
      data: {
        name: 'WhatsApp User',
        phone,
        reason: 'WhatsApp Chatbot Handoff',
        status: 'PENDING',
        priority: 'MEDIUM',
        notes: `User requested human support via WhatsApp chatbot`,
      },
    });

    await this.whatsapp.sendMessage(phone,
      `👤 *Connecting to Human Support*\n\nI'm transferring you to our support team. A representative will respond shortly.\n\n⏰ Our support hours: 9 AM - 8 PM IST\n\nMeanwhile, feel free to describe your issue, and they'll assist you.`
    );

    // Clear cache to reflect status change
    this.conversationCache.delete(phone);

    return { success: true };
  }

  /**
   * Update conversation context
   */
  async updateContext(conversationId, newContext) {
    const conversation = await this.prisma.whatsAppConversation.findUnique({
      where: { id: conversationId },
    });

    await this.prisma.whatsAppConversation.update({
      where: { id: conversationId },
      data: {
        context: { ...conversation.context, ...newContext },
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Notify human agent of new message
   */
  async notifyHumanAgent(phone, message, conversation) {
    // Save message
    await this.saveMessage(conversation.id, 'user', message);
    
    // In production, send notification to support dashboard/Slack/etc.
    console.log(`[HUMAN HANDOFF] New message from ${phone}: ${message}`);
    
    return { success: true, handoff: true };
  }
}

// =============================================================================
// WEBHOOK HANDLER
// =============================================================================

const handleWebhook = (prisma) => {
  const chatbot = new AIChatbot(prisma);

  return async (req, res) => {
    try {
      const { body } = req;

      // WATI Webhook
      if (body.waId && body.text) {
        const phone = body.waId;
        const message = body.text;
        const messageType = body.type || 'text';

        await chatbot.processMessage(phone, message, messageType);
        return res.status(200).json({ success: true });
      }

      // Meta Cloud API Webhook
      if (body.object === 'whatsapp_business_account') {
        const entry = body.entry?.[0];
        const changes = entry?.changes?.[0];
        const value = changes?.value;

        if (value?.messages) {
          for (const msg of value.messages) {
            const phone = msg.from;
            let message = '';
            let messageType = msg.type;

            if (msg.type === 'text') {
              message = msg.text.body;
            } else if (msg.type === 'interactive') {
              // Button or list reply
              message = msg.interactive.button_reply?.title || 
                        msg.interactive.list_reply?.title || '';
            } else if (msg.type === 'image') {
              message = '[Image received]';
              // Handle image for skin analysis
            }

            await chatbot.processMessage(phone, message, messageType);
          }
        }

        return res.status(200).json({ success: true });
      }

      res.status(200).json({ success: true });
    } catch (error) {
      console.error('Webhook error:', error);
      res.status(500).json({ error: 'Webhook processing failed' });
    }
  };
};

// =============================================================================
// EXPORTS
// =============================================================================

module.exports = {
  WhatsAppService,
  AIChatbot,
  handleWebhook,
};
