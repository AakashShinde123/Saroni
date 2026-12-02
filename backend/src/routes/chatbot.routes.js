/**
 * WHATSAPP CHATBOT ROUTES
 * Welnaceuticals
 */

const express = require('express');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { AIChatbot, handleWebhook } = require('../services/whatsapp-chatbot.service');

const router = express.Router();

// =============================================================================
// WEBHOOK ENDPOINTS (Public - called by WhatsApp/WATI)
// =============================================================================

/**
 * Webhook verification (Meta Cloud API)
 * GET /chatbot/webhook
 */
router.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    console.log('WhatsApp webhook verified');
    res.status(200).send(challenge);
  } else {
    res.status(403).send('Forbidden');
  }
});

/**
 * Receive messages webhook
 * POST /chatbot/webhook
 */
router.post('/webhook', (req, res, next) => {
  const handler = handleWebhook(req.prisma);
  return handler(req, res).catch(next);
});

/**
 * WATI webhook
 * POST /chatbot/wati-webhook
 */
router.post('/wati-webhook', (req, res, next) => {
  const handler = handleWebhook(req.prisma);
  return handler(req, res).catch(next);
});

// =============================================================================
// ADMIN ENDPOINTS (Authenticated)
// =============================================================================

/**
 * Get all conversations
 * GET /chatbot/conversations
 */
router.get('/conversations',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'SUPPORT_AGENT']),
  async (req, res, next) => {
    try {
      const { status, page = 1, limit = 20 } = req.query;

      const where = status ? { status } : {};

      const [conversations, total] = await Promise.all([
        req.prisma.whatsAppConversation.findMany({
          where,
          include: {
            messages: {
              take: 1,
              orderBy: { createdAt: 'desc' },
            },
          },
          orderBy: { updatedAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit),
        }),
        req.prisma.whatsAppConversation.count({ where }),
      ]);

      res.json({
        success: true,
        conversations,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Get conversation messages
 * GET /chatbot/conversations/:id/messages
 */
router.get('/conversations/:id/messages',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'SUPPORT_AGENT']),
  async (req, res, next) => {
    try {
      const messages = await req.prisma.whatsAppMessage.findMany({
        where: { conversationId: req.params.id },
        orderBy: { createdAt: 'asc' },
      });

      res.json({
        success: true,
        messages,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Send message as agent (human handoff)
 * POST /chatbot/conversations/:id/send
 */
router.post('/conversations/:id/send',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'SUPPORT_AGENT']),
  async (req, res, next) => {
    try {
      const { message } = req.body;
      const { id } = req.params;

      const conversation = await req.prisma.whatsAppConversation.findUnique({
        where: { id },
      });

      if (!conversation) {
        return res.status(404).json({ success: false, message: 'Conversation not found' });
      }

      const chatbot = new AIChatbot(req.prisma);
      
      // Send message via WhatsApp
      await chatbot.whatsapp.sendMessage(conversation.phone, message);

      // Save message
      await req.prisma.whatsAppMessage.create({
        data: {
          conversationId: id,
          role: 'agent',
          content: message,
          metadata: { agentId: req.userId },
        },
      });

      res.json({
        success: true,
        message: 'Message sent successfully',
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Transfer back to bot
 * POST /chatbot/conversations/:id/transfer-to-bot
 */
router.post('/conversations/:id/transfer-to-bot',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN', 'SUPPORT_AGENT']),
  async (req, res, next) => {
    try {
      const { id } = req.params;

      await req.prisma.whatsAppConversation.update({
        where: { id },
        data: { status: 'ACTIVE' },
      });

      const conversation = await req.prisma.whatsAppConversation.findUnique({
        where: { id },
      });

      // Notify user
      const chatbot = new AIChatbot(req.prisma);
      await chatbot.whatsapp.sendMessage(conversation.phone,
        "You've been transferred back to our AI assistant. How can I help you? Type 'menu' to see options."
      );

      res.json({
        success: true,
        message: 'Transferred to bot',
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Get chatbot analytics
 * GET /chatbot/analytics
 */
router.get('/analytics',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN']),
  async (req, res, next) => {
    try {
      const { startDate, endDate } = req.query;

      const dateFilter = {};
      if (startDate) dateFilter.gte = new Date(startDate);
      if (endDate) dateFilter.lte = new Date(endDate);

      const [
        totalConversations,
        activeConversations,
        humanHandoffs,
        totalMessages,
        messagesByRole,
      ] = await Promise.all([
        req.prisma.whatsAppConversation.count({
          where: startDate ? { createdAt: dateFilter } : {},
        }),
        req.prisma.whatsAppConversation.count({
          where: { status: 'ACTIVE' },
        }),
        req.prisma.whatsAppConversation.count({
          where: { status: 'HUMAN_HANDOFF' },
        }),
        req.prisma.whatsAppMessage.count({
          where: startDate ? { createdAt: dateFilter } : {},
        }),
        req.prisma.whatsAppMessage.groupBy({
          by: ['role'],
          _count: true,
        }),
      ]);

      res.json({
        success: true,
        analytics: {
          totalConversations,
          activeConversations,
          humanHandoffs,
          totalMessages,
          messagesByRole: messagesByRole.reduce((acc, m) => {
            acc[m.role] = m._count;
            return acc;
          }, {}),
          handoffRate: totalConversations > 0 
            ? ((humanHandoffs / totalConversations) * 100).toFixed(2) 
            : 0,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * Update chatbot settings
 * PUT /chatbot/settings
 */
router.put('/settings',
  authenticate,
  authorize(['ADMIN', 'SUPER_ADMIN']),
  async (req, res, next) => {
    try {
      const { 
        welcomeMessage,
        offlineMessage,
        supportHours,
        autoReplyDelay,
        enableAI,
      } = req.body;

      // Store in settings table or environment
      await req.prisma.setting.upsert({
        where: { key: 'chatbot_settings' },
        update: {
          value: JSON.stringify({
            welcomeMessage,
            offlineMessage,
            supportHours,
            autoReplyDelay,
            enableAI,
          }),
        },
        create: {
          key: 'chatbot_settings',
          value: JSON.stringify({
            welcomeMessage,
            offlineMessage,
            supportHours,
            autoReplyDelay,
            enableAI,
          }),
        },
      });

      res.json({
        success: true,
        message: 'Settings updated',
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
